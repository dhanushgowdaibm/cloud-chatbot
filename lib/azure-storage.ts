import { BlobServiceClient, ContainerClient } from '@azure/storage-blob';
import { DefaultAzureCredential } from '@azure/identity';

class AzureStorageService {
  private containerClient: ContainerClient | null = null;

  private async getContainerClient(): Promise<ContainerClient> {
    if (this.containerClient) {
      return this.containerClient;
    }

    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'chatbot-documents';

    if (!connectionString) {
      throw new Error('Azure Storage connection string is not configured');
    }

    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    this.containerClient = blobServiceClient.getContainerClient(containerName);

    // Create container if it doesn't exist
    await this.containerClient.createIfNotExists({
      access: 'private',
    });

    return this.containerClient;
  }

  async uploadFile(file: Buffer, fileName: string, userId: string): Promise<string> {
    try {
      const containerClient = await this.getContainerClient();
      const blobName = `${userId}/${Date.now()}-${fileName}`;
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);

      await blockBlobClient.upload(file, file.length, {
        blobHTTPHeaders: {
          blobContentType: this.getContentType(fileName),
        },
        metadata: {
          userId,
          uploadedAt: new Date().toISOString(),
          originalName: fileName,
        },
      });

      return blobName;
    } catch (error) {
      console.error('Error uploading file to Azure Blob Storage:', error);
      throw new Error('Failed to upload file');
    }
  }

  async downloadFile(blobName: string): Promise<Buffer> {
    try {
      const containerClient = await this.getContainerClient();
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      const downloadResponse = await blockBlobClient.download();
      
      if (!downloadResponse.readableStreamBody) {
        throw new Error('No readable stream body');
      }

      const chunks: Buffer[] = [];
      for await (const chunk of downloadResponse.readableStreamBody) {
        chunks.push(Buffer.from(chunk));
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error('Error downloading file from Azure Blob Storage:', error);
      throw new Error('Failed to download file');
    }
  }

  async listUserFiles(userId: string): Promise<Array<{ name: string; url: string; size: number; uploadedAt: string }>> {
    try {
      const containerClient = await this.getContainerClient();
      const files: Array<{ name: string; url: string; size: number; uploadedAt: string }> = [];

      const prefix = `${userId}/`;
      for await (const blob of containerClient.listBlobsFlat({ prefix })) {
        const blockBlobClient = containerClient.getBlockBlobClient(blob.name);
        const properties = await blockBlobClient.getProperties();
        
        files.push({
          name: properties.metadata?.originalName || blob.name.split('/').pop() || blob.name,
          url: blockBlobClient.url,
          size: blob.properties.contentLength || 0,
          uploadedAt: properties.metadata?.uploadedAt || blob.properties.createdOn?.toISOString() || '',
        });
      }

      return files;
    } catch (error) {
      console.error('Error listing files from Azure Blob Storage:', error);
      throw new Error('Failed to list files');
    }
  }

  async deleteFile(blobName: string): Promise<void> {
    try {
      const containerClient = await this.getContainerClient();
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.delete();
    } catch (error) {
      console.error('Error deleting file from Azure Blob Storage:', error);
      throw new Error('Failed to delete file');
    }
  }

  private getContentType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const contentTypes: { [key: string]: string } = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain',
      json: 'application/json',
      csv: 'text/csv',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };
    return contentTypes[extension || ''] || 'application/octet-stream';
  }
}

export const azureStorage = new AzureStorageService();

// Made with Bob
