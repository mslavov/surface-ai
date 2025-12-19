import { z } from 'zod';

// ============================================================================
// BOUND VALUES
// ============================================================================

/**
 * Creates a BoundValue schema for a given value type.
 * A BoundValue can be:
 * - { literal: T } - static value
 * - { path: string } - reference to data model
 * - { literal: T, path: string } - dynamic with fallback
 */
export const BoundValueSchema = <T extends z.ZodTypeAny>(valueType: T) =>
  z.union([
    z.object({ literal: valueType }).describe('Static value'),
    z.object({ path: z.string() }).describe('Path to data model (e.g., "/form/email")'),
    z.object({
      literal: valueType,
      path: z.string(),
    }).describe('Dynamic value with fallback'),
  ]);

// Convenience schemas for common bound value types
export const BoundStringSchema = BoundValueSchema(z.string())
  .describe('String value (static or from data model)');

export const BoundNumberSchema = BoundValueSchema(z.number())
  .describe('Number value (static or from data model)');

export const BoundBooleanSchema = BoundValueSchema(z.boolean())
  .describe('Boolean value (static or from data model)');

// ============================================================================
// CHILDREN REFERENCES
// ============================================================================

/**
 * Reference to a single child component by ID
 */
export const ChildRefSchema = z.string()
  .describe('ID of a child component');

/**
 * Template for generating children from a data model array
 */
export const TemplateRefSchema = z.object({
  componentId: z.string().describe('ID of the component to use as template'),
  dataPath: z.string().describe('Path to array in data model (e.g., "/items")'),
  keyField: z.string().optional().describe('Field name for stable React keys'),
}).describe('Template for generating children from array data');

/**
 * Reference to child components - explicit list or template-based
 */
export const ChildrenRefSchema = z.union([
  z.object({
    explicit: z.array(z.string()).describe('List of child component IDs'),
  }),
  z.object({
    template: TemplateRefSchema,
  }),
]).describe('Children reference (explicit list or template)');

// ============================================================================
// ACTIONS
// ============================================================================

/**
 * Confirmation dialog configuration
 */
export const ActionConfirmationSchema = z.object({
  title: z.string().describe('Dialog title'),
  message: z.string().describe('Confirmation message'),
  confirmText: z.string().optional().describe('Confirm button text'),
  cancelText: z.string().optional().describe('Cancel button text'),
}).describe('Confirmation dialog before action fires');

/**
 * Context entry for action - specifies data to collect
 */
export const ActionContextEntrySchema = z.object({
  key: z.string().describe('Key name in resolved context'),
  value: BoundValueSchema(z.union([z.string(), z.number(), z.boolean(), z.null()]))
    .describe('Value to collect (static or from data model)'),
}).describe('Data to collect when action fires');

/**
 * Action definition - triggered on user interaction
 */
export const ActionSchema = z.object({
  name: z.string().min(1).describe('Unique action identifier (e.g., "submit_form")'),
  context: z.array(ActionContextEntrySchema).optional()
    .describe('Data to collect when action fires'),
  preventDefault: z.boolean().optional()
    .describe('Prevent default browser behavior'),
  confirm: ActionConfirmationSchema.optional()
    .describe('Show confirmation dialog before firing'),
}).describe('Action triggered on user interaction');

// ============================================================================
// TYPE EXPORTS
// ============================================================================

/**
 * A value that can be either a literal or a reference to the data model.
 * This is the fundamental building block for dynamic UIs.
 */
export type BoundValue<T = string> =
  | { literal: T }
  | { path: string }
  | { literal: T; path: string };

export type ChildRef = string;
export type TemplateRef = z.infer<typeof TemplateRefSchema>;
export type ChildrenRef = z.infer<typeof ChildrenRefSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type ActionConfirmation = z.infer<typeof ActionConfirmationSchema>;
export type ActionContextEntry = z.infer<typeof ActionContextEntrySchema>;
