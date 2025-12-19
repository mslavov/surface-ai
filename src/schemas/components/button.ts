import { z } from 'zod';
import { ChildRefSchema, ActionSchema, BoundBooleanSchema } from '../base';

export const ButtonPropsSchema = z.object({
  child: ChildRefSchema.describe('Child component ID (usually Text)'),
  action: ActionSchema.describe('Action to trigger on click'),
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost', 'danger', 'link']).optional()
    .describe('Visual style variant'),
  size: z.enum(['sm', 'md', 'lg']).optional()
    .describe('Button size'),
  fullWidth: z.boolean().optional()
    .describe('Stretch to full container width'),
  disabled: BoundBooleanSchema.optional()
    .describe('Disable button interactions'),
  loading: BoundBooleanSchema.optional()
    .describe('Show loading spinner'),
  icon: z.string().optional()
    .describe('Icon name'),
  iconPosition: z.enum(['left', 'right']).optional()
    .describe('Icon position relative to text'),
}).describe('Clickable button that triggers actions');

export type ButtonProps = z.infer<typeof ButtonPropsSchema>;
