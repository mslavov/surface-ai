// Path utilities
export {
  parsePath,
  getNestedValue,
  setNestedValue,
  deleteNestedValue,
  hasNestedValue,
  toJsonPointer,
  toDotNotation,
} from './path-utils';

// Resolver utilities
export {
  resolveBoundValue,
  getBoundPath,
  isBound,
  literal,
  bound,
  boundWithDefault,
} from './resolver';

// Stream handling
export {
  handleStreamResponse,
  handleNonStreamResponse,
  isStreamingResponse,
} from './stream-handler';

// Store
export {
  createAIUIStore,
  type AIUIState,
  type AIUIActions,
  type AIUIStore,
  type CreateStoreOptions,
} from './store';
