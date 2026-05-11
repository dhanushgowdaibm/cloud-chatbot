import { NextRequest, NextResponse } from 'next/server';
import { azureStorage } from '@/lib/azure-storage';
import { documentProcessor } from '@/lib/document-processor';
import { vectorStore } from '@/lib/vector-store';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Azure Blob Storage
    const blobName = await azureStorage.uploadFile(buffer, file.name, userId);

    // Process document and extract text
    const { text, chunks, metadata } = await documentProcessor.processDocument(
      buffer,
      file.name
    );

    // Store in vector database for semantic search
    await vectorStore.addDocument(userId, file.name, chunks);

    return NextResponse.json({
      success: true,
      message: 'File uploaded and processed successfully',
      data: {
        blobName,
        fileName: file.name,
        fileSize: file.size,
        metadata,
      },
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const files = await azureStorage.listUserFiles(userId);

    return NextResponse.json({
      success: true,
      files,
    });
  } catch (error) {
    console.error('Error listing files:', error);
    return NextResponse.json(
      { error: 'Failed to list files' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const blobName = searchParams.get('blobName');
    const userId = searchParams.get('userId');
    const fileName = searchParams.get('fileName');

    if (!blobName || !userId || !fileName) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Delete from Azure Blob Storage
    await azureStorage.deleteFile(blobName);

    // Remove from vector store
    vectorStore.removeDocument(userId, fileName);

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}

// Made with Bob
