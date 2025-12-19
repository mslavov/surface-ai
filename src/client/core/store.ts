import { StateCreator } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  ComponentInstance,
  UIMessage,
  UserAction,
  ActionResult,
  Action,
  ActionContextEntry,
} from '../../types';
import { getNestedValue, setNestedValue } from './path-utils';
import { resolveBoundValue } from './resolver';
import { handleStreamResponse, handleNonStreamResponse, isStreamingResponse } from './stream-handler';

// ============================================================================
// STORE STATE
// ============================================================================

export interface AIUIState {
  /** Component registry (flat list by ID) */
  components: Map<string, ComponentInstance>;

  /** Root component ID (what to render) */
  rootId: string | null;

  /** Data model (reactive state for bindings) */
  dataModel: Record<string, unknown>;

  /** Loading state */
  isLoading: boolean;
  loadingMessage: string | null;

  /** Error state */
  error: { message: string; code?: string } | null;

  /** Conversation history (for context) */
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }>;

  /** Styles/theme overrides */
  styles: Record<string, string>;
}

// ============================================================================
// STORE ACTIONS
// ============================================================================

export interface AIUIActions {
  /** Process incoming UI messages */
  processMessages: (messages: UIMessage[]) => void;

  /** Update data model at path */
  setData: (path: string, value: unknown, merge?: boolean) => void;

  /** Get data at path */
  getData: (path: string) => unknown;

  /** Fire an action (resolve context and send to server) */
  fireAction: (action: UserAction) => Promise<ActionResult>;

  /** Send initial message */
  sendMessage: (message: string) => Promise<void>;

  /** Handle an action from a component (resolve context first) */
  handleAction: (action: Action, sourceComponentId: string) => Promise<ActionResult>;

  /** Reset state */
  reset: (clearData?: boolean) => void;

  /** Set loading state */
  setLoading: (loading: boolean, message?: string) => void;

  /** Set error */
  setError: (error: { message: string; code?: string } | null) => void;

  /** Get component by ID */
  getComponent: (id: string) => ComponentInstance | undefined;

  /** Resolve a bound value */
  resolveBoundValue: <T>(bound: { literal?: T; path?: string } | undefined) => T | undefined;
}

export type AIUIStore = AIUIState & AIUIActions;

// ============================================================================
// STORE OPTIONS
// ============================================================================

export interface CreateStoreOptions {
  /** Initial data model values */
  initialData?: Record<string, unknown>;

  /** API endpoint for AIUI requests */
  apiEndpoint: string;

  /** Custom headers for API requests */
  headers?: Record<string, string>;

  /** Called before action is sent (can modify/cancel) */
  onBeforeAction?: (action: UserAction) => UserAction | null;

  /** Called after action response is processed */
  onAfterAction?: (action: UserAction, result: ActionResult) => void;

  /** Error handler */
  onError?: (error: Error) => void;

  /** Debug mode */
  debug?: boolean;
}

// ============================================================================
// STORE CREATOR
// ============================================================================

export function createAIUIStore(
  options: CreateStoreOptions
): StateCreator<AIUIStore, [], [['zustand/immer', never]]> {
  const {
    initialData = {},
    apiEndpoint,
    headers = {},
    onBeforeAction,
    onAfterAction,
    onError,
    debug = false,
  } = options;

  return immer((set, get) => ({
    // ========================================================================
    // INITIAL STATE
    // ========================================================================
    components: new Map(),
    rootId: null,
    dataModel: initialData,
    isLoading: false,
    loadingMessage: null,
    error: null,
    conversationHistory: [],
    styles: {},

    // ========================================================================
    // ACTIONS
    // ========================================================================

    processMessages: (messages) => {
      set((state) => {
        for (const message of messages) {
          // Handle component updates
          if (message.componentUpdate) {
            for (const component of message.componentUpdate.components) {
              state.components.set(component.id, component);
            }
          }

          // Handle data updates
          if (message.dataUpdate) {
            setNestedValue(
              state.dataModel,
              message.dataUpdate.path,
              message.dataUpdate.value,
              message.dataUpdate.merge
            );
          }

          // Handle begin render
          if (message.beginRender) {
            state.rootId = message.beginRender.root;
            if (message.beginRender.styles) {
              state.styles = { ...state.styles, ...message.beginRender.styles };
            }
          }

          // Handle clear
          if (message.clear) {
            state.components.clear();
            state.rootId = null;
            if (message.clear.clearData) {
              state.dataModel = {};
            }
          }

          // Handle loading state
          if (message.loading) {
            state.isLoading = message.loading.show;
            state.loadingMessage = message.loading.message ?? null;
          }

          // Handle error
          if (message.error) {
            state.error = {
              message: message.error.message,
              code: message.error.code,
            };
          }
        }
      });

      if (debug) {
        console.log('[AIUI] Processed messages:', messages);
      }
    },

    setData: (path, value, merge = false) => {
      set((state) => {
        setNestedValue(state.dataModel, path, value, merge);
      });

      if (debug) {
        console.log('[AIUI] setData:', path, value);
      }
    },

    getData: (path) => {
      return getNestedValue(get().dataModel, path);
    },

    getComponent: (id) => {
      return get().components.get(id);
    },

    resolveBoundValue: <T>(bound: { literal?: T; path?: string } | undefined) => {
      return resolveBoundValue(bound as any, get().dataModel);
    },

    handleAction: async (action, sourceComponentId) => {
      const state = get();

      // Resolve all context entries
      const resolvedContext: Record<string, unknown> = {};

      if (action.context) {
        for (const entry of action.context) {
          resolvedContext[entry.key] = resolveBoundValue(entry.value, state.dataModel);
        }
      }

      // Create UserAction
      const userAction: UserAction = {
        actionName: action.name,
        sourceComponentId,
        timestamp: new Date().toISOString(),
        context: resolvedContext,
      };

      // Handle confirmation if required
      if (action.confirm) {
        const confirmed = window.confirm(
          `${action.confirm.title}\n\n${action.confirm.message}`
        );
        if (!confirmed) {
          return { messages: [] };
        }
      }

      // Fire the action
      return get().fireAction(userAction);
    },

    fireAction: async (action) => {
      // Allow interception
      let finalAction = action;
      if (onBeforeAction) {
        const modified = onBeforeAction(action);
        if (modified === null) {
          return { messages: [] }; // Action cancelled
        }
        finalAction = modified;
      }

      set((state) => {
        state.isLoading = true;
        state.error = null;
      });

      if (debug) {
        console.log('[AIUI] Firing action:', finalAction);
      }

      try {
        const response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
          body: JSON.stringify({
            userAction: finalAction,
            conversationHistory: get().conversationHistory,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Handle streaming or non-streaming response
        let result: ActionResult;
        if (isStreamingResponse(response)) {
          result = await handleStreamResponse(response, (messages) => {
            get().processMessages(messages);
          });
        } else {
          result = await handleNonStreamResponse(response);
          if (result.messages) {
            get().processMessages(result.messages);
          }
        }

        // Callback after processing
        if (onAfterAction) {
          onAfterAction(finalAction, result);
        }

        return result;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));

        set((state) => {
          state.error = { message: err.message };
        });

        if (onError) {
          onError(err);
        }

        return { error: { message: err.message } };
      } finally {
        set((state) => {
          state.isLoading = false;
        });
      }
    },

    sendMessage: async (message) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
        state.conversationHistory.push({
          role: 'user',
          content: message,
          timestamp: new Date().toISOString(),
        });
      });

      if (debug) {
        console.log('[AIUI] Sending message:', message);
      }

      try {
        const response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
          body: JSON.stringify({
            userMessage: message,
            conversationHistory: get().conversationHistory,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Handle streaming or non-streaming response
        if (isStreamingResponse(response)) {
          await handleStreamResponse(response, (messages) => {
            get().processMessages(messages);
          });
        } else {
          const result = await handleNonStreamResponse(response);
          if (result.messages) {
            get().processMessages(result.messages);
          }
        }
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));

        set((state) => {
          state.error = { message: err.message };
        });

        if (onError) {
          onError(err);
        }
      } finally {
        set((state) => {
          state.isLoading = false;
        });
      }
    },

    reset: (clearData = false) => {
      set((state) => {
        state.components.clear();
        state.rootId = null;
        state.error = null;
        state.isLoading = false;
        state.loadingMessage = null;
        if (clearData) {
          state.dataModel = {};
          state.conversationHistory = [];
        }
      });

      if (debug) {
        console.log('[AIUI] Reset:', { clearData });
      }
    },

    setLoading: (loading, message) => {
      set((state) => {
        state.isLoading = loading;
        state.loadingMessage = message ?? null;
      });
    },

    setError: (error) => {
      set((state) => {
        state.error = error;
      });
    },
  }));
}
