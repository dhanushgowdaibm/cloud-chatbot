import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export class DocumentProcessor {
  async extractText(buffer: Buffer, fileName: string): Promise<string> {
    const extension = fileName.split('.').pop()?.toLowerCase();

    try {
      switch (extension) {
        case 'pdf':
          return await this.extractFromPDF(buffer);
        case 'doc':
        case 'docx':
          return await this.extractFromWord(buffer);
        case 'txt':
          return buffer.toString('utf-8');
        case 'json':
          return this.extractFromJSON(buffer);
        default:
          throw new Error(`Unsupported file type: ${extension}`);
      }
    } catch (error) {
      console.error('Error extracting text from document:', error);
      throw new Error('Failed to extract text from document');
    }
  }

  private async extractFromPDF(buffer: Buffer): Promise<string> {
    try {
      const data = await pdf(buffer);
      return data.text;
    } catch (error) {
      console.error('Error extracting text from PDF:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  private async extractFromWord(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch (error) {
      console.error('Error extracting text from Word document:', error);
      throw new Error('Failed to extract text from Word document');
    }
  }

  private extractFromJSON(buffer: Buffer): string {
    try {
      const jsonData = JSON.parse(buffer.toString('utf-8'));
      return JSON.stringify(jsonData, null, 2);
    } catch (error) {
      console.error('Error parsing JSON:', error);
      throw new Error('Failed to parse JSON file');
    }
  }

  chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      chunks.push(text.slice(start, end));
      start = end - overlap;
    }

    return chunks;
  }

  async processDocument(buffer: Buffer, fileName: string): Promise<{
    text: string;
    chunks: string[];
    metadata: {
      fileName: string;
      fileSize: number;
      processedAt: string;
      chunkCount: number;
    };
  }> {
    const text = await this.extractText(buffer, fileName);
    const chunks = this.chunkText(text);

    return {
      text,
      chunks,
      metadata: {
        fileName,
        fileSize: buffer.length,
        processedAt: new Date().toISOString(),
        chunkCount: chunks.length,
      },
    };
  }
}

export const documentProcessor = new DocumentProcessor();

// Made with Bob
