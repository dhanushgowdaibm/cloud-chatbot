import { OpenAIClient, AzureKeyCredential } from '@azure/openai';

class AzureOpenAIService {
  private client: OpenAIClient | null = null;
  private deploymentName: string;

  constructor() {
    this.deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4';
  }

  private getClient(): OpenAIClient {
    if (this.client) {
      return this.client;
    }

    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY;

    if (!endpoint || !apiKey) {
      throw new Error('Azure OpenAI credentials are not configured');
    }

    this.client = new OpenAIClient(endpoint, new AzureKeyCredential(apiKey));
    return this.client;
  }

  async chat(messages: Array<{ role: string; content: string }>, context?: string): Promise<string> {
    try {
      const client = this.getClient();

      // Add context to the system message if provided
      const systemMessage = context
        ? `You are a helpful AI assistant with access to the user's documents. Use the following context to answer questions:\n\n${context}\n\nIf the answer cannot be found in the context, say so and provide general assistance.`
        : 'You are a helpful AI assistant. Provide clear, accurate, and helpful responses.';

      const chatMessages = [
        { role: 'system', content: systemMessage },
        ...messages,
      ];

      const result = await client.getChatCompletions(this.deploymentName, chatMessages, {
        maxTokens: 1000,
        temperature: 0.7,
        topP: 0.95,
        frequencyPenalty: 0,
        presencePenalty: 0,
      });

      const response = result.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from Azure OpenAI');
      }

      return response;
    } catch (error) {
      console.error('Error calling Azure OpenAI:', error);
      throw new Error('Failed to get response from AI');
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const client = this.getClient();
      const result = await client.getEmbeddings('text-embedding-ada-002', [text]);
      
      if (!result.data[0]?.embedding) {
        throw new Error('No embedding generated');
      }

      return result.data[0].embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  async streamChat(
    messages: Array<{ role: string; content: string }>,
    context?: string,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    try {
      const client = this.getClient();

      const systemMessage = context
        ? `You are a helpful AI assistant with access to the user's documents. Use the following context to answer questions:\n\n${context}\n\nIf the answer cannot be found in the context, say so and provide general assistance.`
        : 'You are a helpful AI assistant. Provide clear, accurate, and helpful responses.';

      const chatMessages = [
        { role: 'system', content: systemMessage },
        ...messages,
      ];

      const events = await client.streamChatCompletions(this.deploymentName, chatMessages, {
        maxTokens: 1000,
        temperature: 0.7,
      });

      for await (const event of events) {
        for (const choice of event.choices) {
          const delta = choice.delta?.content;
          if (delta) {
            onChunk(delta);
          }
        }
      }
    } catch (error) {
      console.error('Error streaming from Azure OpenAI:', error);
      throw new Error('Failed to stream response from AI');
    }
  }
}

export const azureOpenAI = new AzureOpenAIService();

// Made with Bob
