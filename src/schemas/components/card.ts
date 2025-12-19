import { z } from 'zod';
import { ChildRefSchema } from '../base';

export const CardPropsSchema = z.object({
  child: ChildRefSchema.describe('Card content component'),
  variant: z.enum(['default', 'outlined', 'elevated']).optional()
    .describe('Card style variant'),
  padding: z.enum(['none', 'sm', 'md', 'lg']).optional()
    .describe('Inner padding'),
}).describe('Container card with optional border and elevation');

export type CardProps = z.infer<typeof CardPropsSchema>;
