import { z } from 'zod';
import { BoundStringSchema, BoundBooleanSchema } from '../base';

export const TextAreaPropsSchema = z.object({
  label: BoundStringSchema.optional()
    .describe('Label text above textarea'),
  placeholder: BoundStringSchema.optional()
    .describe('Placeholder text when empty'),
  value: BoundStringSchema.describe('Textarea value (bound to data model path)'),
  disabled: BoundBooleanSchema.optional()
    .describe('Disable textarea'),
  required: z.boolean().optional()
    .describe('Show required indicator'),
  helperText: BoundStringSchema.optional()
    .describe('Helper text below textarea'),
  error: BoundStringSchema.optional()
    .describe('Error message (shows error state)'),
  rows: z.number().optional()
    .describe('Number of visible rows'),
  maxLength: z.number().optional()
    .describe('Maximum character length'),
  resize: z.enum(['none', 'vertical', 'horizontal', 'both']).optional()
    .describe('Resize behavior'),
}).describe('Multi-line text input area');

export type TextAreaProps = z.infer<typeof TextAreaPropsSchema>;
