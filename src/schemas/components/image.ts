import { z } from 'zod';
import { BoundStringSchema } from '../base';

export const ImagePropsSchema = z.object({
  src: BoundStringSchema.describe('Image URL'),
  alt: BoundStringSchema.optional()
    .describe('Alt text for accessibility'),
  size: z.enum(['icon', 'avatar', 'thumbnail', 'small', 'medium', 'large', 'full']).optional()
    .describe('Predefined size'),
  fit: z.enum(['contain', 'cover', 'fill', 'none']).optional()
    .describe('Object fit behavior'),
  rounded: z.union([z.boolean(), z.enum(['sm', 'md', 'lg', 'full'])]).optional()
    .describe('Border radius'),
}).describe('Image display component');

export type ImageProps = z.infer<typeof ImagePropsSchema>;
