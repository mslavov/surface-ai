import { z } from 'zod';
import { BoundNumberSchema } from '../base';

export const ProgressPropsSchema = z.object({
  value: BoundNumberSchema.describe('Progress value 0-100'),
  variant: z.enum(['default', 'success', 'warning', 'error']).optional()
    .describe('Progress bar color'),
  size: z.enum(['sm', 'md', 'lg']).optional()
    .describe('Bar height'),
  showLabel: z.boolean().optional()
    .describe('Show percentage label'),
}).describe('Progress bar for completion status');

export type ProgressProps = z.infer<typeof ProgressPropsSchema>;
