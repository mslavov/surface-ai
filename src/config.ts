import type { ComponentType } from 'react';
import type { z } from 'zod';
import type { CatalogComponentProps } from './client/components/catalog';
import type { ComponentCategory } from './schemas/registry';

// ============================================================================
// LLM CONFIGURATION
// ============================================================================

/**
 * LLM provider configuration
 */
export interface LLMConfig {
  /**
   * Model identifier in format "provider:model"
   *
   * Supported providers:
   * - anthropic: Claude models (claude-sonnet-4-20250514, claude-opus-4-20250514, etc.)
   * - openai: GPT models (gpt-4o, gpt-4o-mini, gpt-4-turbo, etc.)
   * - google: Gemini models (gemini-2.0-flash, gemini-1.5-pro, etc.)
   *
   * @example 'anthropic:claude-sonnet-4-20250514'
   * @example 'openai:gpt-4o'
   * @example 'google:gemini-2.0-flash'
   */
  model: string;

  /**
   * API key for the LLM provider
   * Defaults to reading from environment variable based on provider:
   * - anthropic: ANTHROPIC_API_KEY
   * - openai: OPENAI_API_KEY
   * - google: GOOGLE_GENERATIVE_AI_API_KEY
   */
  apiKey?: string;

  /**
   * Temperature for LLM responses (0-1)
   * @default 0.7
   */
  temperature?: number;

  /**
   * Maximum tokens for LLM response
   * @default 4096
   */
  maxTokens?: number;
}

// ============================================================================
// CUSTOM COMPONENT DEFINITION
// ============================================================================

/**
 * Definition for a custom component
 * Must include both Zod schema (for validation/prompting) and React component
 *
 * @example
 * ```ts
 * const MyChartDefinition: CustomComponentDefinition = {
 *   schema: MyChartPropsSchema,
 *   component: MyChartComponent,
 *   category: 'custom',
 * };
 * ```
 */
export interface CustomComponentDefinition {
  /**
   * Zod schema for component props
   * Used for validation and system prompt generation
   */
  schema: z.ZodTypeAny;

  /**
   * React component implementation
   */
  component: ComponentType<CatalogComponentProps<any>>;

  /**
   * Component category for documentation grouping
   * @default 'custom'
   */
  category?: ComponentCategory;
}

// ============================================================================
// MAIN CONFIG
// ============================================================================

/**
 * Surface AI configuration
 */
export interface SurfaceAIConfig {
  /**
   * LLM configuration
   */
  llm: LLMConfig;

  /**
   * System prompt that defines AI behavior
   */
  systemPrompt: string;

  /**
   * Custom components to register
   * Each component must include a Zod schema and React component
   *
   * @example
   * ```ts
   * customComponents: {
   *   MyChart: {
   *     schema: MyChartPropsSchema,
   *     component: MyChartComponent,
   *   },
   * }
   * ```
   */
  customComponents?: Record<string, CustomComponentDefinition>;

  /**
   * @deprecated Use `customComponents` instead
   * Legacy: Custom components without schemas
   */
  components?: Record<string, ComponentType<CatalogComponentProps<any>>>;

  /**
   * API endpoint path (if different from default)
   * @default '/api/surfaceai'
   */
  apiEndpoint?: string;

  /**
   * Debug mode - enables verbose logging
   * @default false
   */
  debug?: boolean;
}

// ============================================================================
// HELPER
// ============================================================================

/**
 * Helper function for type-safe config definition
 *
 * @example
 * ```ts
 * // surfaceai.config.ts
 * import { defineConfig } from 'surface-ai';
 * import { MyChartPropsSchema, MyChartComponent } from './components/MyChart';
 *
 * export default defineConfig({
 *   llm: {
 *     model: 'anthropic:claude-sonnet-4-20250514',
 *   },
 *   systemPrompt: 'You are a helpful assistant.',
 *   customComponents: {
 *     MyChart: {
 *       schema: MyChartPropsSchema,
 *       component: MyChartComponent,
 *     },
 *   },
 * });
 * ```
 */
export function defineConfig(config: SurfaceAIConfig): SurfaceAIConfig {
  return config;
}
