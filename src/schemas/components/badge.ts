import { z } from 'zod';
import { BoundStringSchema } from '../base';

export const BadgePropsSchema = z.object({
  text: BoundStringSchema.describe('Badge text'),
  variant: z.enum(['default', 'primary', 'success', 'warning', 'error', 'outline']).optional()
    .describe('Badge style variant'),
}).describe('Small label badge for status or categories');

export type BadgeProps = z.infer<typeof BadgePropsSchema>;
