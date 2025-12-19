import { z } from 'zod';
import { BoundStringSchema, BoundBooleanSchema } from '../base';

export const CheckboxPropsSchema = z.object({
  label: BoundStringSchema.describe('Checkbox label'),
  checked: BoundBooleanSchema.describe('Checked state (bound to data model path)'),
  disabled: BoundBooleanSchema.optional()
    .describe('Disable checkbox'),
  helperText: BoundStringSchema.optional()
    .describe('Helper text below checkbox'),
}).describe('Checkbox input for boolean values');

export type CheckboxProps = z.infer<typeof CheckboxPropsSchema>;
