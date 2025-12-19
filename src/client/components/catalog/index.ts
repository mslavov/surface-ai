import type { ComponentType, ReactNode } from 'react';

// Import base types from schemas (source of truth)
import type {
  BoundValue,
  Action,
  ChildrenRef,
  // Component prop types (derived from Zod schemas via z.infer<>)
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
} from '../../../schemas';

// Import all components
import { TextComponent } from './Text';
import { ButtonComponent } from './Button';
import { TextFieldComponent } from './TextField';
import { TextAreaComponent } from './TextArea';
import { CardComponent } from './Card';
import { RowComponent } from './Row';
import { ColumnComponent } from './Column';
import { ListComponent } from './List';
import { SelectComponent } from './Select';
import { CheckboxComponent } from './Checkbox';
import { RadioGroupComponent } from './RadioGroup';
import { ImageComponent } from './Image';
import { DividerComponent } from './Divider';
import { ModalComponent } from './Modal';
import { BadgeComponent } from './Badge';
import { AlertComponent } from './Alert';
import { ProgressComponent } from './Progress';
import { SkeletonComponent } from './Skeleton';

// ============================================================================
// CATALOG COMPONENT PROPS INTERFACE
// ============================================================================

/**
 * Props passed to every catalog component
 */
export interface CatalogComponentProps<P = unknown> {
  /** Component instance ID */
  id: string;

  /** Flex weight for layout purposes */
  weight?: number;

  /** Component-specific props */
  props: P;

  /** Render a single child component by ID */
  renderChild: (childId: string) => ReactNode;

  /** Render multiple children (explicit or template) */
  renderChildren: (childrenRef: ChildrenRef) => ReactNode;

  /** Resolve a BoundValue to its actual value */
  resolveBoundValue: <T>(bound: BoundValue<T> | undefined) => T | undefined;

  /** Handle an action from this component */
  handleAction: (action: Action, componentId: string) => Promise<unknown>;

  /** Update a value in the data model (for two-way binding) */
  setData: (path: string, value: unknown) => void;
}

// ============================================================================
// COMPONENT CATALOG
// ============================================================================

/**
 * Type for the component catalog registry
 * Use this type when registering custom components
 */
export type ComponentCatalog = Record<
  string,
  ComponentType<CatalogComponentProps<any>>
>;

/**
 * Registry mapping component type names to React components
 */
export const componentCatalog: ComponentCatalog = {
  // Layout
  Row: RowComponent,
  Column: ColumnComponent,
  Card: CardComponent,
  List: ListComponent,
  Divider: DividerComponent,
  Modal: ModalComponent,

  // Text & Display
  Text: TextComponent,
  Badge: BadgeComponent,
  Image: ImageComponent,

  // Input
  Button: ButtonComponent,
  TextField: TextFieldComponent,
  TextArea: TextAreaComponent,
  Select: SelectComponent,
  Checkbox: CheckboxComponent,
  RadioGroup: RadioGroupComponent,

  // Feedback
  Alert: AlertComponent,
  Progress: ProgressComponent,
  Skeleton: SkeletonComponent,
};

/**
 * Get a component from the catalog by type name
 */
export function getComponent(
  typeName: string
): ComponentType<CatalogComponentProps<any>> | undefined {
  return componentCatalog[typeName];
}

/**
 * Check if a component type exists in the catalog
 */
export function hasComponent(typeName: string): boolean {
  return typeName in componentCatalog;
}

