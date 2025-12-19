import { z } from 'zod';
import type { UIMessage, ComponentInstance } from '../types';
import {
  schemaRegistry,
  hasComponentSchema,
  ActionSchema as BaseActionSchema,
  ChildrenRefSchema as BaseChildrenRefSchema,
  type SchemaRegistry,
} from '../schemas';

// ============================================================================
// ZOD SCHEMAS FOR MESSAGE VALIDATION
// ============================================================================

// Re-export base schemas for convenience
const BoundValueSchema = z.union([
  z.object({ literal: z.union([z.string(), z.number(), z.boolean(), z.null()]).describe('Static value') }),
  z.object({ path: z.string().describe('JSON pointer path to data model') }),
  z.object({
    literal: z.union([z.string(), z.number(), z.boolean(), z.null()]).describe('Default value'),
    path: z.string().describe('Path to data model, falls back to literal'),
  }),
]).describe('Value that can be static or bound to data model');

const ActionSchema = BaseActionSchema;
const ChildrenRefSchema = BaseChildrenRefSchema;

const ComponentInstanceSchema = z.object({
  id: z.string().min(1).describe('Unique component identifier'),
  weight: z.number().optional().describe('Layout weight for flex sizing'),
  component: z.record(z.unknown()).describe('Component type and props as { Type: {...props} }'),
}).describe('A single UI component instance');

const ComponentUpdateSchema = z.object({
  components: z.array(ComponentInstanceSchema).describe('Components to add or update'),
}).describe('Add or update UI components');

const DataUpdateSchema = z.object({
  path: z.string().describe('JSON pointer path (e.g., /form/email)'),
  value: z.unknown().describe('Value to set at path'),
  merge: z.boolean().optional().describe('Merge with existing object'),
}).describe('Update data model at path');

const BeginRenderSchema = z.object({
  root: z.string().describe('ID of root component to render'),
  styles: z.record(z.string()).optional().describe('Style overrides'),
}).describe('Signal to start rendering');

const ClearSchema = z.object({
  clearData: z.boolean().optional().describe('Also clear data model'),
}).describe('Clear current UI');

const LoadingSchema = z.object({
  show: z.boolean().describe('Show or hide loading state'),
  message: z.string().optional().describe('Loading message'),
}).describe('Control loading state');

const ErrorSchema = z.object({
  message: z.string().describe('Error message to display'),
  code: z.string().optional().describe('Error code'),
  recoverable: z.boolean().optional().describe('Can user retry'),
  retryAction: z.string().optional().describe('Action to retry'),
}).describe('Display error message');

const UIMessageSchema = z.object({
  componentUpdate: ComponentUpdateSchema.optional().describe('Add or update components'),
  dataUpdate: DataUpdateSchema.optional().describe('Update data model'),
  beginRender: BeginRenderSchema.optional().describe('Start rendering'),
  clear: ClearSchema.optional().describe('Clear UI'),
  loading: LoadingSchema.optional().describe('Loading state'),
  error: ErrorSchema.optional().describe('Error message'),
}).describe('UI message - set exactly one property');

const UserActionSchema = z.object({
  actionName: z.string(),
  sourceComponentId: z.string(),
  timestamp: z.string(),
  context: z.record(z.unknown()),
  dataModelSnapshot: z.record(z.unknown()).optional(),
});

const ClientMessageSchema = z.object({
  userMessage: z.string().optional(),
  userAction: UserActionSchema.optional(),
  conversationHistory: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
        timestamp: z.string().optional(),
      })
    )
    .optional(),
  clientError: z
    .object({
      message: z.string(),
      componentId: z.string().optional(),
      stack: z.string().optional(),
    })
    .optional(),
});

// ============================================================================
// VALIDATION RESULT
// ============================================================================

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// ============================================================================
// COMPONENT PROPS VALIDATION
// ============================================================================

/**
 * Validate component props against its registered schema
 *
 * @param componentType - The component type name (e.g., "Button", "Text")
 * @param props - The props object to validate
 * @param customSchemas - Optional custom schema registry to merge with built-in
 */
export function validateComponentProps(
  componentType: string,
  props: unknown,
  customSchemas?: SchemaRegistry
): ValidationResult {
  const registry = customSchemas
    ? { ...schemaRegistry, ...customSchemas }
    : schemaRegistry;

  const registration = registry[componentType];

  if (!registration) {
    return {
      valid: false,
      errors: [`Unknown component type: "${componentType}"`],
      warnings: [],
    };
  }

  const result = registration.schema.safeParse(props);

  if (result.success) {
    return { valid: true, errors: [], warnings: [] };
  }

  const errors = result.error.issues.map((issue) => {
    const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
    return `${componentType}.${path}${issue.message}`;
  });

  return { valid: false, errors, warnings: [] };
}

// ============================================================================
// MESSAGE VALIDATORS
// ============================================================================

/**
 * Validate an array of UI messages
 *
 * @param messages - Array of UI messages to validate
 * @param customSchemas - Optional custom schema registry for component prop validation
 */
export function validateUIMessages(
  messages: UIMessage[],
  customSchemas?: SchemaRegistry
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const result = UIMessageSchema.safeParse(message);

    if (!result.success) {
      errors.push(`Message ${i}: ${result.error.message}`);
    }

    // Additional semantic validation
    if (message.componentUpdate) {
      const ids = new Set<string>();
      for (const component of message.componentUpdate.components) {
        if (ids.has(component.id)) {
          warnings.push(`Message ${i}: Duplicate component ID "${component.id}"`);
        }
        ids.add(component.id);

        // Validate component ID format
        if (!/^[a-zA-Z0-9_-]+$/.test(component.id)) {
          warnings.push(
            `Message ${i}: Component ID "${component.id}" contains invalid characters`
          );
        }

        // Validate component props against schema
        const componentTypes = Object.keys(component.component);
        if (componentTypes.length === 1) {
          const [type] = componentTypes;
          const props = (component.component as Record<string, unknown>)[type];

          // Only validate if we have a schema for this component
          const registry = customSchemas
            ? { ...schemaRegistry, ...customSchemas }
            : schemaRegistry;

          if (type in registry) {
            const propsResult = validateComponentProps(type, props, customSchemas);
            if (!propsResult.valid) {
              // Add as warnings, not errors, to be lenient with LLM output
              warnings.push(
                ...propsResult.errors.map(
                  (e) => `Message ${i}, component "${component.id}": ${e}`
                )
              );
            }
          } else {
            warnings.push(
              `Message ${i}: Unknown component type "${type}" for "${component.id}"`
            );
          }
        }
      }
    }

    // Check that dataUpdate has valid path format
    if (message.dataUpdate) {
      const path = message.dataUpdate.path;
      if (!path.startsWith('/') && !path.includes('.')) {
        warnings.push(
          `Message ${i}: Data path "${path}" should be JSON pointer format (/foo/bar) or dot notation (foo.bar)`
        );
      }
    }

    // Check that beginRender has a root
    if (message.beginRender && !message.beginRender.root) {
      errors.push(`Message ${i}: beginRender must have a root component ID`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate a single component instance
 */
export function validateComponentInstance(
  component: ComponentInstance,
  customSchemas?: SchemaRegistry
): ValidationResult {
  const result = ComponentInstanceSchema.safeParse(component);

  if (!result.success) {
    return {
      valid: false,
      errors: [result.error.message],
      warnings: [],
    };
  }

  // Also validate component props if we have a schema
  const warnings: string[] = [];
  const componentTypes = Object.keys(component.component);

  if (componentTypes.length === 1) {
    const [type] = componentTypes;
    const props = (component.component as Record<string, unknown>)[type];

    const registry = customSchemas
      ? { ...schemaRegistry, ...customSchemas }
      : schemaRegistry;

    if (type in registry) {
      const propsResult = validateComponentProps(type, props, customSchemas);
      if (!propsResult.valid) {
        warnings.push(...propsResult.errors);
      }
    }
  }

  return {
    valid: true,
    errors: [],
    warnings,
  };
}

/**
 * Validate client message
 */
export function validateClientMessage(message: unknown): ValidationResult {
  const result = ClientMessageSchema.safeParse(message);

  return {
    valid: result.success,
    errors: result.success ? [] : [result.error.message],
    warnings: [],
  };
}

// Export schemas for external use
export {
  UIMessageSchema,
  ComponentInstanceSchema,
  ClientMessageSchema,
  ActionSchema,
  BoundValueSchema,
};
