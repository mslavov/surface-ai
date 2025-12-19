import { z } from 'zod';

export const SkeletonPropsSchema = z.object({
  variant: z.enum(['text', 'circular', 'rectangular']).optional()
    .describe('Skeleton shape'),
  width: z.union([z.string(), z.number()]).optional()
    .describe('Width (CSS value or pixels)'),
  height: z.union([z.string(), z.number()]).optional()
    .describe('Height (CSS value or pixels)'),
  lines: z.number().optional()
    .describe('Number of text lines (for text variant)'),
}).describe('Loading placeholder skeleton');

export type SkeletonProps = z.infer<typeof SkeletonPropsSchema>;
