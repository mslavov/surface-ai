import { z } from 'zod';
import { ChildrenRefSchema } from '../base';

export const ListPropsSchema = z.object({
  children: ChildrenRefSchema.describe('List item components'),
  direction: z.enum(['vertical', 'horizontal']).optional()
    .describe('List direction'),
  gap: z.number().optional()
    .describe('Gap between items in pixels'),
  dividers: z.boolean().optional()
    .describe('Show dividers between items'),
}).describe('List container for displaying items');

export type ListProps = z.infer<typeof ListPropsSchema>;
