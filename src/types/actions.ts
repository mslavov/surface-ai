import type { UIMessage } from './messages';

// ============================================================================
// ACTION DEFINITION
// Re-exported from schemas (source of truth)
// ============================================================================

export type {
  Action,
  ActionConfirmation,
  ActionContextEntry,
} from '../schemas';

// ============================================================================
// USER ACTION (Sent to server after resolution)
// ============================================================================

/**
 * The resolved action sent to the server when user interacts with UI.
 * All paths have been resolved to actual values.
 */
export interface UserAction {
  /** The action name (from Action.name) */
  actionName: string;

  /** ID of the component that triggered the action */
  sourceComponentId: string;

  /** ISO 8601 timestamp of when action fired */
  timestamp: string;

  /** Resolved context - all paths converted to actual values */
  context: Record<string, unknown>;

  /** Current data model snapshot (optional, for debugging) */
  dataModelSnapshot?: Record<string, unknown>;
}

// ============================================================================
// ACTION RESULT (Response from server)
// ============================================================================

/**
 * What the server can respond with after processing an action
 */
export interface ActionResult {
  /** New UI messages to process */
  messages?: UIMessage[];

  /** Error to display (if action failed) */
  error?: {
    message: string;
    code?: string;
  };

  /** Optional: Redirect URL */
  redirect?: string;

  /** Optional: Download file */
  download?: {
    url: string;
    filename: string;
  };
}
