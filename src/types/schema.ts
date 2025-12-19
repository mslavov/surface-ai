import type {
  TextProps,
  ButtonProps,
  TextFieldProps,
  TextAreaProps,
  CardProps,
  RowProps,
  ColumnProps,
  ListProps,
  SelectProps,
  CheckboxProps,
  RadioGroupProps,
  ImageProps,
  DividerProps,
  ModalProps,
  BadgeProps,
  AlertProps,
  ProgressProps,
  SkeletonProps,
} from './components';

// ============================================================================
// BOUND VALUES & CHILDREN REFS
// Re-exported from schemas (source of truth)
// ============================================================================

export type {
  BoundValue,
  ChildRef,
  ChildrenRef,
  TemplateRef,
} from '../schemas';

// Import for use in type guards
import type { BoundValue, ChildrenRef, TemplateRef } from '../schemas';

/**
 * Helper type to extract the resolved type from a BoundValue
 */
export type ResolvedValue<T extends BoundValue<unknown>> =
  T extends BoundValue<infer U> ? U : never;

// ============================================================================
// COMPONENT DEFINITIONS (Discriminated Union)
// ============================================================================

/**
 * Discriminated union of all component types.
 * Each component is represented as an object with a single key (the component type name)
 * and the component's props as the value.
 */
export type ComponentDefinition =
  | { Text: TextProps }
  | { Button: ButtonProps }
  | { TextField: TextFieldProps }
  | { TextArea: TextAreaProps }
  | { Card: CardProps }
  | { Row: RowProps }
  | { Column: ColumnProps }
  | { List: ListProps }
  | { Select: SelectProps }
  | { Checkbox: CheckboxProps }
  | { RadioGroup: RadioGroupProps }
  | { Image: ImageProps }
  | { Divider: DividerProps }
  | { Modal: ModalProps }
  | { Badge: BadgeProps }
  | { Alert: AlertProps }
  | { Progress: ProgressProps }
  | { Skeleton: SkeletonProps };

/**
 * Extract component type name from ComponentDefinition
 */
export type ComponentType = keyof ComponentDefinition extends infer K
  ? K extends string
    ? K
    : never
  : never;

// ============================================================================
// COMPONENT INSTANCE
// ============================================================================

/**
 * A component instance in the flat component list.
 * Each component has a unique ID and a component definition.
 */
export interface ComponentInstance {
  /** Unique identifier for this component */
  id: string;

  /**
   * Flex weight for layout purposes (default: 1)
   * Used in Row/Column for proportional sizing
   */
  weight?: number;

  /** The component definition (discriminated union) */
  component: ComponentDefinition;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Check if a value is a BoundValue with a literal
 */
export function hasLiteral<T>(bound: BoundValue<T>): bound is { literal: T } | { literal: T; path: string } {
  return 'literal' in bound;
}

/**
 * Check if a value is a BoundValue with a path
 */
export function hasPath<T>(bound: BoundValue<T>): bound is { path: string } | { literal: T; path: string } {
  return 'path' in bound;
}

/**
 * Check if children ref is explicit
 */
export function isExplicitChildren(ref: ChildrenRef): ref is { explicit: string[] } {
  return 'explicit' in ref;
}

/**
 * Check if children ref is template
 */
export function isTemplateChildren(ref: ChildrenRef): ref is { template: TemplateRef } {
  return 'template' in ref;
}
