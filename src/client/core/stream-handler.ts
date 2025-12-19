import type { UIMessage, ActionResult } from '../../types';

/**
 * Handle a streaming SSE response from the server
 * Parses raw UIMessage objects as they stream in
 *
 * @param response - The fetch Response object with SSE stream
 * @param onMessages - Callback to process UI messages as they arrive
 * @returns ActionResult with all accumulated messages
 */
export async function handleStreamResponse(
  response: Response,
  onMessages: (messages: UIMessage[]) => void
): Promise<ActionResult> {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No response body available');
  }

  const decoder = new TextDecoder();
  let buffer = '';
  const allMessages: UIMessage[] = [];

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      // Keep the last incomplete line in the buffer
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmedLine = line.trim();

        // Skip empty lines
        if (!trimmedLine) {
          continue;
        }

        // SSE data lines start with "data: "
        if (trimmedLine.startsWith('data: ')) {
          const data = trimmedLine.slice(6);

          // Check for stream end signal
          if (data === '[DONE]') {
            continue;
          }

          try {
            // Server sends raw UIMessage objects directly
            const uiMessage: UIMessage = JSON.parse(data);

            // Handle error messages
            if (uiMessage.error) {
              throw new Error(uiMessage.error.message);
            }

            allMessages.push(uiMessage);
            onMessages([uiMessage]);
          } catch (parseError) {
            // Skip invalid JSON lines during streaming
            // This can happen when JSON is split across chunks
            if (parseError instanceof SyntaxError) {
              continue;
            }
            throw parseError;
          }
        }
      }
    }

    // Process any remaining buffer content
    if (buffer.trim()) {
      const trimmedBuffer = buffer.trim();
      if (trimmedBuffer.startsWith('data: ')) {
        const data = trimmedBuffer.slice(6);
        if (data !== '[DONE]') {
          try {
            const uiMessage: UIMessage = JSON.parse(data);
            if (!uiMessage.error) {
              allMessages.push(uiMessage);
              onMessages([uiMessage]);
            }
          } catch {
            // Ignore parse errors at end of stream
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return { messages: allMessages };
}

/**
 * Create a simple non-streaming fetch request
 * Falls back to this if streaming is not available
 */
export async function handleNonStreamResponse(
  response: Response
): Promise<ActionResult> {
  const data = await response.json();

  if (data.error) {
    return { error: data.error };
  }

  if (data.messages) {
    return { messages: data.messages };
  }

  return { messages: [] };
}

/**
 * Check if a response is a streaming SSE response
 */
export function isStreamingResponse(response: Response): boolean {
  const contentType = response.headers.get('Content-Type');
  return contentType?.includes('text/event-stream') ?? false;
}
