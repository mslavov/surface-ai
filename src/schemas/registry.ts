import { z } from 'zod';

// ============================================================================
// SCHEMA REGISTRY TYPES
// ============================================================================

/**
 * Component category for organization and documentation
 */
export type ComponentCategory =
  | 'layout'
  | 'text-display'
  | 'input'
  | 'feedback'
  | 'custom';

/**
 * Schema registration entry - server-safe (no React)
 */
export interface SchemaRegistration {
  /** Zod schema for component props */
  schema: z.ZodTypeAny;

  /** Category for documentation grouping */
  category: ComponentCategory;
}

/**
 * Schema registry type - maps component names to their schemas
 */
export type SchemaRegistry = Record<string, SchemaRegistration>;
