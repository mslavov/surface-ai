import type { ComponentInstance } from './schema';
import type { UserAction } from './actions';

// ============================================================================
// SERVER -> CLIENT MESSAGES
// ============================================================================

/**
 * A single message from server to client.
 * Exactly one property should be set.
 */
export interface UIMessage {
  /** Add or update components */
  componentUpdate?: ComponentUpdateMessage;

  /** Update data model */
  dataUpdate?: DataUpdateMessage;

  /** Signal to start rendering */
  beginRender?: BeginRenderMessage;

  /** Clear the current UI */
  clear?: ClearMessage;

  /** Show loading state */
  loading?: LoadingMessage;

  /** Show error */
  error?: ErrorMessage;
}

export interface ComponentUpdateMessage {
  /** Components to add or update (by ID) */
  components: ComponentInstance[];
}

export interface DataUpdateMessage {
  /** JSON pointer path (e.g., "/form/email") */
  path: string;

  /** Value to set at path */
  value: unknown;

  /** Merge strategy for objects */
  merge?: boolean;
}

export interface BeginRenderMessage {
  /** ID of root component to render */
  root: string;

  /** Optional styles/theme overrides */
  styles?: Record<string, string>;
}

export interface ClearMessage {
  /** If true, also clear data model */
  clearData?: boolean;
}

export interface LoadingMessage {
  /** Show loading overlay */
  show: boolean;

  /** Loading message */
  message?: string;
}

export interface ErrorMessage {
  /** Error message to display */
  message: string;

  /** Error code */
  code?: string;

  /** Whether error is recoverable */
  recoverable?: boolean;

  /** Action to retry */
  retryAction?: string;
}

// ============================================================================
// CLIENT -> SERVER MESSAGES
// ============================================================================

/**
 * Message sent from client to server
 */
export interface ClientMessage {
  /** Initial instructions for LLM to generate first UI (first request only) */
  initialInstructions?: string;

  /** User action (button click, form submit, etc.) - all requests after init */
  userAction?: UserAction;

  /** Conversation history for context (includes assistant JSON responses) */
  conversationHistory?: ConversationMessage[];

  /** Client error report */
  clientError?: {
    message: string;
    componentId?: string;
    stack?: string;
  };
}

/**
 * A message in conversation history
 */
export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if a UIMessage has componentUpdate
 */
export function hasComponentUpdate(msg: UIMessage): msg is UIMessage & { componentUpdate: ComponentUpdateMessage } {
  return msg.componentUpdate !== undefined;
}

/**
 * Check if a UIMessage has dataUpdate
 */
export function hasDataUpdate(msg: UIMessage): msg is UIMessage & { dataUpdate: DataUpdateMessage } {
  return msg.dataUpdate !== undefined;
}

/**
 * Check if a UIMessage has beginRender
 */
export function hasBeginRender(msg: UIMessage): msg is UIMessage & { beginRender: BeginRenderMessage } {
  return msg.beginRender !== undefined;
}

/**
 * Check if a UIMessage has error
 */
export function hasError(msg: UIMessage): msg is UIMessage & { error: ErrorMessage } {
  return msg.error !== undefined;
}
