// ============================================================================
// SURFACE-AI SERVER EXPORTS
// ============================================================================

// Handler
export { createHandler } from './handler';

// Provider utilities
export {
  createModel,
  parseModelString,
  getApiKey,
  getApiKeyEnvVar,
  type ProviderName,
  type ProviderConfig,
} from './provider';

// Config types
export type { SurfaceAIConfig, LLMConfig } from '../config';

// Prompt
export {
  buildSystemPrompt,
  formatActionMessage,
  type BuildPromptOptions,
} from './prompt';

// Schema generation (auto-generated from Zod schemas)
export {
  generateComponentDescriptions,
  getUIMessageJsonSchema,
  getAIUIJsonSchema,
} from './schema-generator';

// Schema registry (for custom component registration)
export {
  schemaRegistry,
  getComponentNames,
  getComponentSchema,
  hasComponentSchema,
  getComponentsByCategory,
  type SchemaRegistry,
  type SchemaRegistration,
  type ComponentCategory,
} from '../schemas';

// Validator
export {
  validateUIMessages,
  validateComponentInstance,
  validateComponentProps,
  validateClientMessage,
  UIMessageSchema,
  ComponentInstanceSchema,
  ClientMessageSchema,
  ActionSchema,
  BoundValueSchema,
  type ValidationResult,
} from './validator';

// Re-export relevant types for server usage
export type {
  UIMessage,
  UserAction,
  ClientMessage,
  ComponentInstance,
  Action,
} from '../types';
