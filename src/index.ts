// ============================================================================
// SURFACE-AI CLIENT EXPORTS
// ============================================================================

// Main component
export { SurfaceAI, type SurfaceAIProps } from './client/SurfaceAI';

// Config
export { defineConfig, type SurfaceAIConfig, type LLMConfig } from './config';

// Component catalog (for custom components)
export { componentCatalog, getComponent, hasComponent } from './client/components/catalog';
export type { ComponentCatalog, CatalogComponentProps } from './client/components/catalog';

// Types (for advanced usage)
export type {
  // Schema types
  BoundValue,
  ComponentInstance,
  ComponentDefinition,
  ChildrenRef,
  TemplateRef,
  // Action types
  Action,
  ActionContextEntry,
  ActionConfirmation,
  UserAction,
  ActionResult,
  // Component props
  TextProps,
  ButtonProps,
  TextFieldProps,
  TextAreaProps,
  CardProps,
  RowProps,
  ColumnProps,
  ListProps,
  SelectProps,
  SelectOption,
  CheckboxProps,
  RadioGroupProps,
  RadioOption,
  ImageProps,
  DividerProps,
  ModalProps,
  BadgeProps,
  AlertProps,
  ProgressProps,
  SkeletonProps,
  // Message types
  UIMessage,
  ComponentUpdateMessage,
  DataUpdateMessage,
  BeginRenderMessage,
  ClearMessage,
  LoadingMessage,
  ErrorMessage,
  ClientMessage,
  ConversationMessage,
} from './types';
