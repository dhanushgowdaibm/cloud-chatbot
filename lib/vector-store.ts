import { azureOpenAI } from './azure-openai';

interface DocumentChunk {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    fileName: string;
    userId: string;
    chunkIndex: number;
    uploadedAt: string;
  };
}

class VectorStore {
  private documents: Map<string, DocumentChunk[]> = new Map();

  async addDocument(
    userId: string,
    fileName: string,
    chunks: string[]
  ): Promise<void> {
    const documentChunks: DocumentChunk[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await azureOpenAI.generateEmbedding(chunks[i]);
      documentChunks.push({
        id: `${userId}-${fileName}-${i}`,
        text: chunks[i],
        embedding,
        metadata: {
          fileName,
          userId,
          chunkIndex: i,
          uploadedAt: new Date().toISOString(),
        },
      });
    }

    const key = `${userId}-${fileName}`;
    this.documents.set(key, documentChunks);
  }

  async searchSimilar(
    userId: string,
    query: string,
    topK: number = 5
  ): Promise<string[]> {
    const queryEmbedding = await azureOpenAI.generateEmbedding(query);
    const userDocs: DocumentChunk[] = [];

    // Collect all chunks for the user
    for (const [key, chunks] of this.documents.entries()) {
      if (key.startsWith(`${userId}-`)) {
        userDocs.push(...chunks);
      }
    }

    if (userDocs.length === 0) {
      return [];
    }

    // Calculate cosine similarity for each chunk
    const similarities = userDocs.map((doc) => ({
      text: doc.text,
      similarity: this.cosineSimilarity(queryEmbedding, doc.embedding),
      metadata: doc.metadata,
    }));

    // Sort by similarity and return top K
    similarities.sort((a, b) => b.similarity - a.similarity);
    return similarities.slice(0, topK).map((s) => s.text);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  removeDocument(userId: string, fileName: string): void {
    const key = `${userId}-${fileName}`;
    this.documents.delete(key);
  }

  getUserDocuments(userId: string): string[] {
    const fileNames: string[] = [];
    for (const [key] of this.documents.entries()) {
      if (key.startsWith(`${userId}-`)) {
        const fileName = key.substring(userId.length + 1);
        if (!fileNames.includes(fileName)) {
          fileNames.push(fileName);
        }
      }
    }
    return fileNames;
  }

  clearUserDocuments(userId: string): void {
    const keysToDelete: string[] = [];
    for (const [key] of this.documents.entries()) {
      if (key.startsWith(`${userId}-`)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach((key) => this.documents.delete(key));
  }
}

export const vectorStore = new VectorStore();

// Made with Bob
