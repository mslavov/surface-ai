import { z } from 'zod';

export const DividerPropsSchema = z.object({
  orientation: z.enum(['horizontal', 'vertical']).optional()
    .describe('Divider orientation'),
  variant: z.enum(['solid', 'dashed', 'dotted']).optional()
    .describe('Line style'),
}).describe('Visual separator between content sections');

export type DividerProps = z.infer<typeof DividerPropsSchema>;
