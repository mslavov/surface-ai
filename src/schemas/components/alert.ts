import { z } from 'zod';
import { ChildRefSchema, BoundStringSchema, ActionSchema } from '../base';

export const AlertPropsSchema = z.object({
  child: ChildRefSchema.describe('Alert content component'),
  variant: z.enum(['info', 'success', 'warning', 'error']).optional()
    .describe('Alert type/severity'),
  title: BoundStringSchema.optional()
    .describe('Alert title'),
  dismissible: z.boolean().optional()
    .describe('Allow dismissing the alert'),
  onDismiss: ActionSchema.optional()
    .describe('Action when dismissed'),
}).describe('Alert box for important messages');

export type AlertProps = z.infer<typeof AlertPropsSchema>;
