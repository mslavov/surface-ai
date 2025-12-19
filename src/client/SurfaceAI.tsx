'use client';

import React, {
  memo,
  useRef,
  useMemo,
  useEffect,
  createContext,
  useContext,
  type ReactNode,
  type ComponentType,
} from 'react';
import { create, StoreApi, useStore } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  ComponentInstance,
  ChildrenRef,
  BoundValue,
  Action,
  UIMessage,
  UserAction,
  ActionResult,
} from '../types';
import {
  componentCatalog,
  type CatalogComponentProps,
  type ComponentCatalog,
} from './components/catalog';
import { getNestedValue, setNestedValue } from './core/path-utils';
import { resolveBoundValue as resolveValue } from './core/resolver';
import {
  handleStreamResponse,
  handleNonStreamResponse,
  isStreamingResponse,
} from './core/stream-handler';

// ============================================================================
// PROPS
// ============================================================================

export interface SurfaceAIProps {
  /** Optional className for positioning/styling the container */
  className?: string;

  /** Custom components to add to the catalog */
  components?: Partial<ComponentCatalog>;

  /** Initial instructions for LLM to generate first UI */
  initialInstructions?: string;

  /** Initial data model values */
  initialData?: Record<string, unknown>;

  /** API endpoint (default: '/api/surfaceai') */
  apiEndpoint?: string;

  /** Custom headers for API requests */
  headers?: Record<string, string>;

  /** Called when error occurs */
  onError?: (error: Error) => void;

  /** Called when loading state changes */
  onLoadingChange?: (loading: boolean) => void;

  /** Render prop for custom loading indicator */
  renderLoading?: () => ReactNode;

  /** Render prop for custom error display */
  renderError?: (error: { message: string; code?: string }) => ReactNode;

  /** Render prop for empty state */
  renderEmpty?: () => ReactNode;

  /** Enable debug logging */
  debug?: boolean;
}

// ============================================================================
// INTERNAL STORE TYPES
// ============================================================================

interface StoreState {
  components: Map<string, ComponentInstance>;
  rootId: string | null;
  dataModel: Record<string, unknown>;
  isLoading: boolean;
  loadingMessage: string | null;
  error: { message: string; code?: string } | null;
  conversationHistory: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }>;
  styles: Record<string, string>;
}

interface StoreActions {
  processMessages: (messages: UIMessage[]) => void;
  setData: (path: string, value: unknown, merge?: boolean) => void;
  getData: (path: string) => unknown;
  getComponent: (id: string) => ComponentInstance | undefined;
  handleAction: (action: Action, sourceComponentId: string) => Promise<ActionResult>;
  sendInitialInstructions: (instructions: string) => Promise<void>;
  reset: (clearData?: boolean) => void;
  resolveBoundValue: <T>(bound: BoundValue<T> | undefined) => T | undefined;
}

type InternalStore = StoreState & StoreActions;

// ============================================================================
// INTERNAL CONTEXTS
// ============================================================================

const StoreContext = createContext<StoreApi<InternalStore> | null>(null);
const CatalogContext = createContext<ComponentCatalog>(componentCatalog);
const DataPathContext = createContext<string>('/');

function useInternalStore() {
  const storeApi = useContext(StoreContext);
  if (!storeApi) {
    throw new Error('SurfaceAI store context not found');
  }
  return useStore(storeApi);
}

// ============================================================================
// CREATE STORE
// ============================================================================

interface CreateStoreOptions {
  initialData: Record<string, unknown>;
  apiEndpoint: string;
  headers: Record<string, string>;
  onError?: (error: Error) => void;
  onLoadingChange?: (loading: boolean) => void;
  debug: boolean;
}

function createInternalStore(options: CreateStoreOptions): StoreApi<InternalStore> {
  const { initialData, apiEndpoint, headers, onError, onLoadingChange, debug } = options;

  return create<InternalStore>()(
    immer((set, get) => ({
      // State
      components: new Map(),
      rootId: null,
      dataModel: initialData,
      isLoading: false,
      loadingMessage: null,
      error: null,
      conversationHistory: [],
      styles: {},

      // Actions
      processMessages: (messages) => {
        set((state) => {
          for (const message of messages) {
            if (message.componentUpdate) {
              for (const component of message.componentUpdate.components) {
                state.components.set(component.id, component);
              }
            }

            if (message.dataUpdate) {
              setNestedValue(
                state.dataModel,
                message.dataUpdate.path,
                message.dataUpdate.value,
                message.dataUpdate.merge
              );
            }

            if (message.beginRender) {
              state.rootId = message.beginRender.root;
              if (message.beginRender.styles) {
                state.styles = { ...state.styles, ...message.beginRender.styles };
              }
            }

            if (message.clear) {
              state.components.clear();
              state.rootId = null;
              if (message.clear.clearData) {
                state.dataModel = {};
              }
            }

            if (message.loading) {
              state.isLoading = message.loading.show;
              state.loadingMessage = message.loading.message ?? null;
            }

            if (message.error) {
              state.error = {
                message: message.error.message,
                code: message.error.code,
              };
            }
          }
        });

        if (debug) {
          console.log('[SurfaceAI] Processed messages:', messages);
        }
      },

      setData: (path, value, merge = false) => {
        set((state) => {
          setNestedValue(state.dataModel, path, value, merge);
        });
        if (debug) {
          console.log('[SurfaceAI] setData:', path, value);
        }
      },

      getData: (path) => {
        return getNestedValue(get().dataModel, path);
      },

      getComponent: (id) => {
        return get().components.get(id);
      },

      resolveBoundValue: <T,>(bound: BoundValue<T> | undefined): T | undefined => {
        return resolveValue(bound as any, get().dataModel);
      },

      handleAction: async (action, sourceComponentId) => {
        const state = get();

        // Resolve context entries
        const resolvedContext: Record<string, unknown> = {};
        if (action.context) {
          for (const entry of action.context) {
            resolvedContext[entry.key] = resolveValue(entry.value, state.dataModel);
          }
        }

        // Create UserAction
        const userAction: UserAction = {
          actionName: action.name,
          sourceComponentId,
          timestamp: new Date().toISOString(),
          context: resolvedContext,
        };

        // Handle confirmation
        if (action.confirm) {
          const confirmed = window.confirm(
            `${action.confirm.title}\n\n${action.confirm.message}`
          );
          if (!confirmed) {
            return { messages: [] };
          }
        }

        // Add user action to history BEFORE request
        set((state) => {
          state.isLoading = true;
          state.error = null;
          state.conversationHistory.push({
            role: 'user',
            content: `[ACTION] ${action.name}: ${JSON.stringify(resolvedContext)}`,
            timestamp: new Date().toISOString(),
          });
        });
        onLoadingChange?.(true);

        if (debug) {
          console.log('[SurfaceAI] Firing action:', userAction);
        }

        try {
          const response = await fetch(apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify({
              userAction,
              conversationHistory: get().conversationHistory,
            }),
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          let result: ActionResult;
          const allMessages: UIMessage[] = [];

          if (isStreamingResponse(response)) {
            result = await handleStreamResponse(response, (messages) => {
              allMessages.push(...messages);
              get().processMessages(messages);
            });
          } else {
            result = await handleNonStreamResponse(response);
            if (result.messages) {
              allMessages.push(...result.messages);
              get().processMessages(result.messages);
            }
          }

          // Add assistant response to history AFTER response
          set((state) => {
            state.conversationHistory.push({
              role: 'assistant',
              content: JSON.stringify(allMessages),
              timestamp: new Date().toISOString(),
            });
          });

          return result;
        } catch (error) {
          const err = error instanceof Error ? error : new Error(String(error));
          set((state) => {
            state.error = { message: err.message };
          });
          onError?.(err);
          return { error: { message: err.message } };
        } finally {
          set((state) => {
            state.isLoading = false;
          });
          onLoadingChange?.(false);
        }
      },

      sendInitialInstructions: async (instructions) => {
        set((state) => {
          state.isLoading = true;
          state.error = null;
          // No user message in history for initial instructions
        });
        onLoadingChange?.(true);

        if (debug) {
          console.log('[SurfaceAI] Sending initial instructions:', instructions);
        }

        try {
          const response = await fetch(apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify({
              initialInstructions: instructions,
              conversationHistory: [], // Empty for initial request
            }),
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          const allMessages: UIMessage[] = [];

          if (isStreamingResponse(response)) {
            await handleStreamResponse(response, (messages) => {
              allMessages.push(...messages);
              get().processMessages(messages);
            });
          } else {
            const result = await handleNonStreamResponse(response);
            if (result.messages) {
              allMessages.push(...result.messages);
              get().processMessages(result.messages);
            }
          }

          // Add assistant response to history (first message in conversation)
          set((state) => {
            state.conversationHistory.push({
              role: 'assistant',
              content: JSON.stringify(allMessages),
              timestamp: new Date().toISOString(),
            });
          });
        } catch (error) {
          const err = error instanceof Error ? error : new Error(String(error));
          set((state) => {
            state.error = { message: err.message };
          });
          onError?.(err);
        } finally {
          set((state) => {
            state.isLoading = false;
          });
          onLoadingChange?.(false);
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
          console.log('[SurfaceAI] Reset:', { clearData });
        }
      },
    }))
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Self-contained Surface AI component
 *
 * Renders AI-generated UI components in a container. No providers or hooks needed.
 *
 * @example
 * ```tsx
 * import { SurfaceAI } from 'surface-ai';
 *
 * export default function Page() {
 *   return (
 *     <SurfaceAI
 *       initialInstructions="Create a todo list interface"
 *       className="h-[500px]"
 *     />
 *   );
 * }
 * ```
 */
export function SurfaceAI({
  className,
  components: customComponents,
  initialInstructions,
  initialData = {},
  apiEndpoint = '/api/surfaceai',
  headers = {},
  onError,
  onLoadingChange,
  renderLoading,
  renderError,
  renderEmpty,
  debug = false,
}: SurfaceAIProps) {
  // Create store once per component instance
  const storeRef = useRef<StoreApi<InternalStore>>();

  if (!storeRef.current) {
    storeRef.current = createInternalStore({
      initialData,
      apiEndpoint,
      headers,
      onError,
      onLoadingChange,
      debug,
    });
  }

  const store = storeRef.current;

  // Subscribe to store state
  const { rootId, components, isLoading, error, styles } = useStore(store);

  // Merge custom components with default catalog
  const mergedCatalog = useMemo<ComponentCatalog>(() => {
    if (!customComponents || Object.keys(customComponents).length === 0) {
      return componentCatalog;
    }
    const validCustomComponents: ComponentCatalog = {};
    for (const [key, component] of Object.entries(customComponents)) {
      if (component) {
        validCustomComponents[key] = component;
      }
    }
    return { ...componentCatalog, ...validCustomComponents };
  }, [customComponents]);

  // Send initial instructions on mount
  useEffect(() => {
    if (initialInstructions) {
      store.getState().sendInitialInstructions(initialInstructions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Error state
  if (error) {
    if (renderError) return <>{renderError(error)}</>;
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg" role="alert">
        <p className="text-red-800 font-medium">Error</p>
        <p className="text-red-700 text-sm mt-1">{error.message}</p>
        {error.code && <p className="text-red-600 text-xs mt-1">Code: {error.code}</p>}
      </div>
    );
  }

  // Loading state (initial, before any UI)
  if (isLoading && !rootId) {
    if (renderLoading) return <>{renderLoading()}</>;
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  // Empty state
  if (!rootId) {
    if (renderEmpty) return <>{renderEmpty()}</>;
    return null;
  }

  const rootComponent = components.get(rootId);
  if (!rootComponent) return null;

  // Render component tree
  return (
    <StoreContext.Provider value={store}>
      <CatalogContext.Provider value={mergedCatalog}>
        <div
          className={className ?? 'surface-ai-root'}
          style={styles as React.CSSProperties}
        >
          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10 pointer-events-none">
              <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full" />
            </div>
          )}

          {/* Component tree */}
          <ComponentNode instance={rootComponent} />
        </div>
      </CatalogContext.Provider>
    </StoreContext.Provider>
  );
}

// ============================================================================
// COMPONENT NODE
// ============================================================================

interface ComponentNodeProps {
  instance: ComponentInstance;
}

const ComponentNode = memo(function ComponentNode({ instance }: ComponentNodeProps) {
  const store = useInternalStore();
  const catalog = useContext(CatalogContext);

  // Extract component type and props
  const [componentType, componentProps] = useMemo(() => {
    const def = instance.component;
    const entries = Object.entries(def);
    if (entries.length !== 1) {
      console.error('Invalid component definition:', def);
      return [null, null];
    }
    return entries[0] as [string, unknown];
  }, [instance.component]);

  if (!componentType || !componentProps) return null;

  const Component = catalog[componentType];
  if (!Component) {
    console.warn(`Unknown component type: ${componentType}`);
    return null;
  }

  // Helper to render a single child
  const renderChild = (childId: string): ReactNode => {
    const childInstance = store.getComponent(childId);
    if (!childInstance) {
      console.warn(`Child component not found: ${childId}`);
      return null;
    }
    return <ComponentNode key={childId} instance={childInstance} />;
  };

  // Helper to render multiple children
  const renderChildren = (childrenRef: ChildrenRef): ReactNode => {
    if ('explicit' in childrenRef) {
      return childrenRef.explicit.map(renderChild);
    }

    if ('template' in childrenRef) {
      const { componentId, dataPath, keyField } = childrenRef.template;
      const templateInstance = store.getComponent(componentId);
      const dataArray = store.resolveBoundValue({ path: dataPath }) as unknown[];

      if (!Array.isArray(dataArray) || !templateInstance) {
        return null;
      }

      return dataArray.map((item, index) => {
        const key =
          keyField && typeof item === 'object' && item !== null
            ? String((item as Record<string, unknown>)[keyField])
            : String(index);

        return (
          <DataPathContext.Provider key={key} value={`${dataPath}/${index}`}>
            <ComponentNode instance={templateInstance} />
          </DataPathContext.Provider>
        );
      });
    }

    return null;
  };

  return (
    <Component
      id={instance.id}
      weight={instance.weight}
      props={componentProps}
      renderChild={renderChild}
      renderChildren={renderChildren}
      resolveBoundValue={store.resolveBoundValue}
      handleAction={(action) => store.handleAction(action, instance.id)}
      setData={store.setData}
    />
  );
});
