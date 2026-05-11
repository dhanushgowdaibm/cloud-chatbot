import { NextRequest, NextResponse } from 'next/server';
import { azureOpenAI } from '@/lib/azure-openai';
import { vectorStore } from '@/lib/vector-store';

export async function POST(request: NextRequest) {
  try {
    const { messages, userId } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get the last user message
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return NextResponse.json(
        { error: 'Last message must be from user' },
        { status: 400 }
      );
    }

    // Search for relevant context from user's documents
    const relevantChunks = await vectorStore.searchSimilar(
      userId,
      lastMessage.content,
      5
    );

    // Build context from relevant chunks
    const context = relevantChunks.length > 0
      ? relevantChunks.join('\n\n---\n\n')
      : undefined;

    // Get response from Azure OpenAI
    const response = await azureOpenAI.chat(messages, context);

    return NextResponse.json({
      success: true,
      message: response,
      hasContext: relevantChunks.length > 0,
    });
  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}

// Streaming endpoint
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const messagesParam = searchParams.get('messages');
    const userId = searchParams.get('userId');

    if (!messagesParam || !userId) {
      return NextResponse.json(
        { error: 'Messages and userId are required' },
        { status: 400 }
      );
    }

    const messages = JSON.parse(messagesParam);
    const lastMessage = messages[messages.length - 1];

    // Search for relevant context
    const relevantChunks = await vectorStore.searchSimilar(
      userId,
      lastMessage.content,
      5
    );

    const context = relevantChunks.length > 0
      ? relevantChunks.join('\n\n---\n\n')
      : undefined;

    // Create a readable stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          await azureOpenAI.streamChat(messages, context, (chunk) => {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`));
          });
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Error in streaming chat API:', error);
    return NextResponse.json(
      { error: 'Failed to stream chat message' },
      { status: 500 }
    );
  }
}

// Made with Bob
