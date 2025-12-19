import { z } from 'zod';
import { BoundStringSchema, BoundBooleanSchema } from '../base';

export const TextFieldPropsSchema = z.object({
  label: BoundStringSchema.optional()
    .describe('Label text above input'),
  placeholder: BoundStringSchema.optional()
    .describe('Placeholder text when empty'),
  value: BoundStringSchema.describe('Input value (bound to data model path for two-way binding)'),
  type: z.enum(['text', 'email', 'password', 'number', 'tel', 'url']).optional()
    .describe('Input type'),
  disabled: BoundBooleanSchema.optional()
    .describe('Disable input'),
  required: z.boolean().optional()
    .describe('Show required indicator'),
  helperText: BoundStringSchema.optional()
    .describe('Helper text below input'),
  error: BoundStringSchema.optional()
    .describe('Error message (shows error state)'),
  pattern: z.string().optional()
    .describe('Validation pattern (regex)'),
  min: z.number().optional()
    .describe('Minimum value for number type'),
  max: z.number().optional()
    .describe('Maximum value for number type'),
}).describe('Single-line text input field');

export type TextFieldProps = z.infer<typeof TextFieldPropsSchema>;
