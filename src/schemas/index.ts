// ============================================================================
// SURFACE-AI SCHEMAS
// Server-safe Zod schemas for component props validation and prompt generation
// ============================================================================

// Base schemas (shared primitives)
export {
  BoundValueSchema,
  BoundStringSchema,
  BoundNumberSchema,
  BoundBooleanSchema,
  ChildRefSchema,
  ChildrenRefSchema,
  TemplateRefSchema,
  ActionSchema,
  ActionConfirmationSchema,
  ActionContextEntrySchema,
} from './base';

// Base types
export type {
  BoundValue,
  ChildRef,
  ChildrenRef,
  TemplateRef,
  Action,
  ActionConfirmation,
  ActionContextEntry,
} from './base';

// Registry types
export type {
  ComponentCategory,
  SchemaRegistration,
  SchemaRegistry,
} from './registry';

// ============================================================================
// COMPONENT SCHEMAS
// ============================================================================

// Layout components
export { RowPropsSchema, type RowProps } from './components/row';
export { ColumnPropsSchema, type ColumnProps } from './components/column';
export { CardPropsSchema, type CardProps } from './components/card';
export { ListPropsSchema, type ListProps } from './components/list';
export { DividerPropsSchema, type DividerProps } from './components/divider';
export { ModalPropsSchema, type ModalProps } from './components/modal';

// Text & Display components
export { TextPropsSchema, type TextProps } from './components/text';
export { ImagePropsSchema, type ImageProps } from './components/image';
export { BadgePropsSchema, type BadgeProps } from './components/badge';
export { AlertPropsSchema, type AlertProps } from './components/alert';
export { ProgressPropsSchema, type ProgressProps } from './components/progress';
export { SkeletonPropsSchema, type SkeletonProps } from './components/skeleton';

// Input components
export { ButtonPropsSchema, type ButtonProps } from './components/button';
export { TextFieldPropsSchema, type TextFieldProps } from './components/text-field';
export { TextAreaPropsSchema, type TextAreaProps } from './components/text-area';
export {
  SelectPropsSchema,
  SelectOptionSchema,
  type SelectProps,
  type SelectOption,
} from './components/select';
export { CheckboxPropsSchema, type CheckboxProps } from './components/checkbox';
export {
  RadioGroupPropsSchema,
  RadioOptionSchema,
  type RadioGroupProps,
  type RadioOption,
} from './components/radio-group';

// ============================================================================
// SCHEMA REGISTRY
// ============================================================================

import type { SchemaRegistry } from './registry';

import { RowPropsSchema } from './components/row';
import { ColumnPropsSchema } from './components/column';
import { CardPropsSchema } from './components/card';
import { ListPropsSchema } from './components/list';
import { DividerPropsSchema } from './components/divider';
import { ModalPropsSchema } from './components/modal';
import { TextPropsSchema } from './components/text';
import { ImagePropsSchema } from './components/image';
import { BadgePropsSchema } from './components/badge';
import { AlertPropsSchema } from './components/alert';
import { ProgressPropsSchema } from './components/progress';
import { SkeletonPropsSchema } from './components/skeleton';
import { ButtonPropsSchema } from './components/button';
import { TextFieldPropsSchema } from './components/text-field';
import { TextAreaPropsSchema } from './components/text-area';
import { SelectPropsSchema } from './components/select';
import { CheckboxPropsSchema } from './components/checkbox';
import { RadioGroupPropsSchema } from './components/radio-group';

/**
 * Built-in component schema registry.
 * Maps component names to their Zod schemas and categories.
 */
export const schemaRegistry: SchemaRegistry = {
  // Layout
  Row: { schema: RowPropsSchema, category: 'layout' },
  Column: { schema: ColumnPropsSchema, category: 'layout' },
  Card: { schema: CardPropsSchema, category: 'layout' },
  List: { schema: ListPropsSchema, category: 'layout' },
  Divider: { schema: DividerPropsSchema, category: 'layout' },
  Modal: { schema: ModalPropsSchema, category: 'layout' },

  // Text & Display
  Text: { schema: TextPropsSchema, category: 'text-display' },
  Image: { schema: ImagePropsSchema, category: 'text-display' },
  Badge: { schema: BadgePropsSchema, category: 'text-display' },
  Alert: { schema: AlertPropsSchema, category: 'feedback' },
  Progress: { schema: ProgressPropsSchema, category: 'feedback' },
  Skeleton: { schema: SkeletonPropsSchema, category: 'feedback' },

  // Input
  Button: { schema: ButtonPropsSchema, category: 'input' },
  TextField: { schema: TextFieldPropsSchema, category: 'input' },
  TextArea: { schema: TextAreaPropsSchema, category: 'input' },
  Select: { schema: SelectPropsSchema, category: 'input' },
  Checkbox: { schema: CheckboxPropsSchema, category: 'input' },
  RadioGroup: { schema: RadioGroupPropsSchema, category: 'input' },
};

/**
 * Get all registered component names
 */
export function getComponentNames(): string[] {
  return Object.keys(schemaRegistry);
}

/**
 * Get component schema by name
 */
export function getComponentSchema(name: string) {
  return schemaRegistry[name]?.schema;
}

/**
 * Check if a component is registered
 */
export function hasComponentSchema(name: string): boolean {
  return name in schemaRegistry;
}

/**
 * Get components by category
 */
export function getComponentsByCategory(category: string): string[] {
  return Object.entries(schemaRegistry)
    .filter(([_, reg]) => reg.category === category)
    .map(([name]) => name);
}
