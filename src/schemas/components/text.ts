import { z } from 'zod';
import { BoundStringSchema } from '../base';

export const TextPropsSchema = z.object({
  text: BoundStringSchema.describe('Text content to display'),
  variant: z.enum(['h1', 'h2', 'h3', 'h4', 'body', 'caption', 'code']).optional()
    .describe('Typography variant'),
  weight: z.enum(['normal', 'medium', 'semibold', 'bold']).optional()
    .describe('Font weight'),
  color: z.enum(['default', 'muted', 'primary', 'success', 'warning', 'error']).optional()
    .describe('Text color'),
  align: z.enum(['left', 'center', 'right']).optional()
    .describe('Text alignment'),
  markdown: z.boolean().optional()
    .describe('Enable markdown rendering'),
}).describe('Text display for headings, paragraphs, and inline text');

export type TextProps = z.infer<typeof TextPropsSchema>;
