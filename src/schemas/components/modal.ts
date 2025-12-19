import { z } from 'zod';
import { ChildRefSchema, BoundStringSchema } from '../base';

export const ModalPropsSchema = z.object({
  trigger: ChildRefSchema.describe('Component that triggers the modal (e.g., a button)'),
  content: ChildRefSchema.describe('Content to show inside the modal'),
  title: BoundStringSchema.optional()
    .describe('Modal title'),
  closable: z.boolean().optional()
    .describe('Show close button'),
  closeOnOverlay: z.boolean().optional()
    .describe('Close when clicking overlay'),
  defaultOpen: z.boolean().optional()
    .describe('Initial open state'),
}).describe('Modal dialog triggered by a child component');

export type ModalProps = z.infer<typeof ModalPropsSchema>;
