import { z } from 'zod';
import { ChildrenRefSchema } from '../base';

export const ColumnPropsSchema = z.object({
  children: ChildrenRefSchema.describe('Child components'),
  gap: z.number().optional()
    .describe('Gap between children in pixels'),
  justify: z.enum(['start', 'center', 'end', 'between', 'around', 'evenly']).optional()
    .describe('Vertical alignment'),
  align: z.enum(['start', 'center', 'end', 'stretch']).optional()
    .describe('Horizontal alignment'),
}).describe('Vertical flex container for column layouts');

export type ColumnProps = z.infer<typeof ColumnPropsSchema>;
