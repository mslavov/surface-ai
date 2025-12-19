import type { LanguageModel } from 'ai';

// ============================================================================
// TYPES
// ============================================================================

export type ProviderName = 'anthropic' | 'openai' | 'google';

export interface ProviderConfig {
  provider: ProviderName;
  model: string;
}

// ============================================================================
// PROVIDER UTILITIES
// ============================================================================

/**
 * Parse model string to get provider and model name
 * @example "anthropic:claude-sonnet-4-20250514" => { provider: "anthropic", model: "claude-sonnet-4-20250514" }
 */
export function parseModelString(modelString: string): ProviderConfig {
  const colonIndex = modelString.indexOf(':');
  if (colonIndex === -1) {
    throw new Error(
      `Invalid model format: "${modelString}". Expected "provider:model" (e.g., "anthropic:claude-sonnet-4-20250514")`
    );
  }

  const provider = modelString.slice(0, colonIndex) as ProviderName;
  const model = modelString.slice(colonIndex + 1);

  if (!['anthropic', 'openai', 'google'].includes(provider)) {
    throw new Error(
      `Unknown provider: "${provider}". Supported providers: anthropic, openai, google`
    );
  }

  return { provider, model };
}

/**
 * Get environment variable name for provider API key
 */
export function getApiKeyEnvVar(provider: ProviderName): string {
  const envVars: Record<ProviderName, string> = {
    anthropic: 'ANTHROPIC_API_KEY',
    openai: 'OPENAI_API_KEY',
    google: 'GOOGLE_GENERATIVE_AI_API_KEY',
  };
  return envVars[provider];
}

/**
 * Get API key from environment or throw helpful error
 */
export function getApiKey(provider: ProviderName, configApiKey?: string): string {
  if (configApiKey) {
    return configApiKey;
  }

  const envVar = getApiKeyEnvVar(provider);
  const apiKey = process.env[envVar];

  if (!apiKey) {
    throw new Error(
      `API key not found for ${provider}. ` +
      `Set ${envVar} in your environment or provide apiKey in config.`
    );
  }

  return apiKey;
}

// ============================================================================
// MODEL FACTORY
// ============================================================================

/**
 * Create a language model instance from provider:model string.
 * Dynamically imports the appropriate AI SDK provider package.
 *
 * @param modelString - Model in "provider:model" format
 * @param apiKey - Optional API key override
 * @returns LanguageModel instance for use with AI SDK
 *
 * @example
 * const model = await createModel('anthropic:claude-sonnet-4-20250514');
 * const model = await createModel('openai:gpt-4o', 'sk-...');
 */
export async function createModel(
  modelString: string,
  apiKey?: string
): Promise<LanguageModel> {
  const { provider, model } = parseModelString(modelString);
  const resolvedApiKey = getApiKey(provider, apiKey);

  switch (provider) {
    case 'anthropic': {
      try {
        const { createAnthropic } = await import('@ai-sdk/anthropic');
        const anthropic = createAnthropic({ apiKey: resolvedApiKey });
        return anthropic(model);
      } catch (error) {
        const err = error as Error & { code?: string };
        if (err.code === 'ERR_MODULE_NOT_FOUND' || err.message?.includes('Cannot find module')) {
          throw new Error(
            `Anthropic provider not installed. Run: npm install @ai-sdk/anthropic`
          );
        }
        throw error;
      }
    }

    case 'openai': {
      try {
        const { createOpenAI } = await import('@ai-sdk/openai');
        const openai = createOpenAI({ apiKey: resolvedApiKey });
        return openai(model);
      } catch (error) {
        const err = error as Error & { code?: string };
        if (err.code === 'ERR_MODULE_NOT_FOUND' || err.message?.includes('Cannot find module')) {
          throw new Error(
            `OpenAI provider not installed. Run: npm install @ai-sdk/openai`
          );
        }
        throw error;
      }
    }

    case 'google': {
      try {
        const { createGoogleGenerativeAI } = await import('@ai-sdk/google');
        const google = createGoogleGenerativeAI({ apiKey: resolvedApiKey });
        return google(model);
      } catch (error) {
        const err = error as Error & { code?: string };
        if (err.code === 'ERR_MODULE_NOT_FOUND' || err.message?.includes('Cannot find module')) {
          throw new Error(
            `Google provider not installed. Run: npm install @ai-sdk/google`
          );
        }
        throw error;
      }
    }

    default: {
      // TypeScript exhaustive check
      const _exhaustive: never = provider;
      throw new Error(`Unknown provider: ${_exhaustive}`);
    }
  }
}
