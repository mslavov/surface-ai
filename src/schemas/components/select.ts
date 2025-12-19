import { z } from 'zod';
import { BoundStringSchema, BoundBooleanSchema } from '../base';

export const SelectOptionSchema = z.object({
  label: z.string().describe('Display text'),
  value: z.string().describe('Option value'),
  disabled: z.boolean().optional().describe('Disable this option'),
}).describe('Select option');

export const SelectPropsSchema = z.object({
  label: BoundStringSchema.optional()
    .describe('Label text above select'),
  placeholder: BoundStringSchema.optional()
    .describe('Placeholder text when no selection'),
  value: BoundStringSchema.describe('Selected value (bound to data model path)'),
  disabled: BoundBooleanSchema.optional()
    .describe('Disable select'),
  required: z.boolean().optional()
    .describe('Show required indicator'),
  error: BoundStringSchema.optional()
    .describe('Error message (shows error state)'),
  options: z.array(SelectOptionSchema).optional()
    .describe('Static options list'),
  optionsPath: z.string().optional()
    .describe('Path to options array in data model'),
  optionLabelKey: z.string().optional()
    .describe('Key for option label when using optionsPath'),
  optionValueKey: z.string().optional()
    .describe('Key for option value when using optionsPath'),
}).describe('Dropdown select input');

export type SelectOption = z.infer<typeof SelectOptionSchema>;
export type SelectProps = z.infer<typeof SelectPropsSchema>;
