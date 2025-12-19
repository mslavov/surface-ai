import { streamObject, type LanguageModel } from 'ai';
import type { UIMessage, ClientMessage } from '../types';
import type { SurfaceAIConfig } from '../config';
import { UIMessageSchema } from './validator';
import { buildSystemPrompt, formatActionMessage } from './prompt';
import { createModel } from './provider';

// ============================================================================
// SSE UTILITIES
// ============================================================================

/**
 * Create an SSE-formatted message
 */
function formatSSEMessage(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

/**
 * Create a text encoder for streaming
 */
function createStreamEncoder(): TextEncoder {
  return new TextEncoder();
}

// ============================================================================
// HANDLER
// ============================================================================

// Cached model instance
let cachedModel: { modelString: string; model: LanguageModel } | null = null;

/**
 * Create a Surface AI request handler from config file
 *
 * Uses Vercel AI SDK's streamObject for validated structured output.
 *
 * @example
 * ```ts
 * // app/api/surfaceai/route.ts
 * import { createHandler } from 'surface-ai/server';
 * import config from '@/surfaceai.config';
 *
 * export const POST = createHandler(config);
 * ```
 */
export function createHandler(config: SurfaceAIConfig) {
  const { llm, systemPrompt, debug = false } = config;

  // Build the full system prompt
  const fullSystemPrompt = buildSystemPrompt({
    customPrompt: systemPrompt,
    includeSchema: true,
    includeDescriptions: true,
  });

  return async function handler(request: Request): Promise<Response> {
    try {
      const body = (await request.json()) as ClientMessage;
      const { initialInstructions, userAction, conversationHistory = [] } = body;

      // Build conversation messages for LLM
      const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

      // Add conversation history
      for (const msg of conversationHistory) {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }

      // Add current request
      if (initialInstructions) {
        // First request - instructions become user message
        messages.push({
          role: 'user',
          content: initialInstructions,
        });
      } else if (userAction) {
        // Subsequent requests - format as action
        messages.push({
          role: 'user',
          content: formatActionMessage(userAction),
        });
      } else if (body.clientError) {
        messages.push({
          role: 'user',
          content: `[CLIENT ERROR]\nMessage: ${body.clientError.message}\nComponent: ${body.clientError.componentId || 'unknown'}\n\nPlease acknowledge the error and provide guidance.`,
        });
      } else {
        return new Response(
          JSON.stringify({ error: 'No instructions or action provided' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (debug) {
        console.log('[SurfaceAI Server] Messages:', messages.length);
      }

      // Get or create cached model instance
      if (!cachedModel || cachedModel.modelString !== llm.model) {
        const model = await createModel(llm.model, llm.apiKey);
        cachedModel = { modelString: llm.model, model };
      }

      // Use streamObject with array output for validated UIMessage objects
      const { elementStream } = streamObject({
        model: cachedModel.model,
        output: 'array',
        schema: UIMessageSchema,
        system: fullSystemPrompt,
        messages,
        temperature: llm.temperature ?? 0.7,
        maxTokens: llm.maxTokens ?? 4096,
      });

      // Create SSE stream from elementStream
      const encoder = createStreamEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const uiMessage of elementStream) {
              if (debug) {
                console.log('[SurfaceAI Server] UIMessage:', JSON.stringify(uiMessage));
              }
              controller.enqueue(encoder.encode(formatSSEMessage(uiMessage)));
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (streamError) {
            const err = streamError instanceof Error ? streamError : new Error(String(streamError));
            console.error('[SurfaceAI Server] Stream error:', err);

            const errorMessage: UIMessage = {
              error: {
                message: err.message || 'Stream error occurred',
                recoverable: true,
              },
            };
            controller.enqueue(encoder.encode(formatSSEMessage(errorMessage)));
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      console.error('[SurfaceAI Server] Error:', err);

      // Return error as SSE stream
      const encoder = createStreamEncoder();
      const stream = new ReadableStream({
        start(controller) {
          const errorMessage: UIMessage = {
            error: {
              message: err.message || 'An unexpected error occurred',
              recoverable: true,
            },
          };
          controller.enqueue(encoder.encode(formatSSEMessage(errorMessage)));
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }
  };
}
