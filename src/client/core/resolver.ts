import type { BoundValue } from '../../types';
import { getNestedValue } from './path-utils';

/**
 * Resolve a BoundValue to its actual value using the data model
 *
 * Resolution priority:
 * 1. If path exists and has a value in data model, use that
 * 2. Otherwise, use literal if present
 * 3. Return undefined if neither
 *
 * @example
 * const dataModel = { form: { email: 'user@example.com' } };
 *
 * // Literal only
 * resolveBoundValue({ literal: 'default' }, dataModel) // 'default'
 *
 * // Path only
 * resolveBoundValue({ path: '/form/email' }, dataModel) // 'user@example.com'
 *
 * // Path with fallback
 * resolveBoundValue({ literal: 'fallback', path: '/form/missing' }, dataModel) // 'fallback'
 */
export function resolveBoundValue<T>(
  bound: BoundValue<T> | undefined,
  dataModel: Record<string, unknown>
): T | undefined {
  if (!bound) {
    return undefined;
  }

  // Try path first if present
  if ('path' in bound && bound.path) {
    const pathValue = getNestedValue(dataModel, bound.path);
    if (pathValue !== undefined) {
      return pathValue as T;
    }
  }

  // Fall back to literal
  if ('literal' in bound) {
    return bound.literal;
  }

  return undefined;
}

/**
 * Get the path from a BoundValue if it has one
 */
export function getBoundPath<T>(bound: BoundValue<T> | undefined): string | null {
  if (!bound) {
    return null;
  }
  if ('path' in bound && bound.path) {
    return bound.path;
  }
  return null;
}

/**
 * Check if a BoundValue is bound to a path (as opposed to literal only)
 */
export function isBound<T>(bound: BoundValue<T> | undefined): boolean {
  return getBoundPath(bound) !== null;
}

/**
 * Create a literal BoundValue
 */
export function literal<T>(value: T): BoundValue<T> {
  return { literal: value };
}

/**
 * Create a path-bound BoundValue
 */
export function bound<T = string>(path: string): BoundValue<T> {
  return { path };
}

/**
 * Create a BoundValue with both path and literal fallback
 */
export function boundWithDefault<T>(path: string, defaultValue: T): BoundValue<T> {
  return { path, literal: defaultValue };
}
