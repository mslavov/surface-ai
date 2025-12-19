import { z } from 'zod';
import { ChildrenRefSchema } from '../base';

export const RowPropsSchema = z.object({
  children: ChildrenRefSchema.describe('Child components'),
  gap: z.number().optional()
    .describe('Gap between children in pixels'),
  justify: z.enum(['start', 'center', 'end', 'between', 'around', 'evenly']).optional()
    .describe('Horizontal alignment'),
  align: z.enum(['start', 'center', 'end', 'stretch', 'baseline']).optional()
    .describe('Vertical alignment'),
  wrap: z.boolean().optional()
    .describe('Allow children to wrap to next line'),
}).describe('Horizontal flex container for row layouts');

export type RowProps = z.infer<typeof RowPropsSchema>;
