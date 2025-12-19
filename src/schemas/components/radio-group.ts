import { z } from 'zod';
import { BoundStringSchema, BoundBooleanSchema } from '../base';

export const RadioOptionSchema = z.object({
  label: z.string().describe('Display text'),
  value: z.string().describe('Option value'),
  disabled: z.boolean().optional().describe('Disable this option'),
}).describe('Radio option');

export const RadioGroupPropsSchema = z.object({
  label: BoundStringSchema.optional()
    .describe('Group label'),
  value: BoundStringSchema.describe('Selected value (bound to data model path)'),
  disabled: BoundBooleanSchema.optional()
    .describe('Disable all options'),
  error: BoundStringSchema.optional()
    .describe('Error message'),
  orientation: z.enum(['horizontal', 'vertical']).optional()
    .describe('Layout orientation'),
  options: z.array(RadioOptionSchema)
    .describe('Radio options'),
}).describe('Radio button group for single selection');

export type RadioOption = z.infer<typeof RadioOptionSchema>;
export type RadioGroupProps = z.infer<typeof RadioGroupPropsSchema>;
