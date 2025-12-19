/**
 * Parse a JSON pointer path or dot notation path into segments
 *
 * @example
 * parsePath('/form/email') // ['form', 'email']
 * parsePath('form.email')  // ['form', 'email']
 * parsePath('/items/0/name') // ['items', '0', 'name']
 */
export function parsePath(path: string): string[] {
  if (path.startsWith('/')) {
    // JSON pointer format
    return path.slice(1).split('/').filter(Boolean);
  }
  // Dot notation
  return path.split('.').filter(Boolean);
}

/**
 * Get a value at a path from a nested object
 *
 * @example
 * const obj = { form: { email: 'test@example.com' } };
 * getNestedValue(obj, '/form/email') // 'test@example.com'
 */
export function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = parsePath(path);
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined;
    }
    if (typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return current;
}

/**
 * Set a value at a path in a nested object
 * Creates intermediate objects as needed
 * Works with immer's mutable draft state
 *
 * @example
 * const obj = {};
 * setNestedValue(obj, '/form/email', 'test@example.com');
 * // obj is now { form: { email: 'test@example.com' } }
 */
export function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
  merge = false
): void {
  const parts = parsePath(path);

  if (parts.length === 0) {
    return;
  }

  let current: Record<string, unknown> = obj;

  // Navigate to parent, creating objects as needed
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!(part in current) || typeof current[part] !== 'object' || current[part] === null) {
      // Check if next part is numeric (array index)
      const nextPart = parts[i + 1];
      const isNextNumeric = /^\d+$/.test(nextPart);
      current[part] = isNextNumeric ? [] : {};
    }
    current = current[part] as Record<string, unknown>;
  }

  const lastPart = parts[parts.length - 1];

  // Handle merge option for objects
  if (
    merge &&
    typeof current[lastPart] === 'object' &&
    current[lastPart] !== null &&
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  ) {
    current[lastPart] = { ...(current[lastPart] as object), ...(value as object) };
  } else {
    current[lastPart] = value;
  }
}

/**
 * Delete a value at a path in a nested object
 *
 * @example
 * const obj = { form: { email: 'test@example.com' } };
 * deleteNestedValue(obj, '/form/email');
 * // obj is now { form: {} }
 */
export function deleteNestedValue(obj: Record<string, unknown>, path: string): boolean {
  const parts = parsePath(path);

  if (parts.length === 0) {
    return false;
  }

  let current: Record<string, unknown> = obj;

  // Navigate to parent
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!(part in current) || typeof current[part] !== 'object' || current[part] === null) {
      return false;
    }
    current = current[part] as Record<string, unknown>;
  }

  const lastPart = parts[parts.length - 1];
  if (lastPart in current) {
    delete current[lastPart];
    return true;
  }

  return false;
}

/**
 * Check if a path exists in a nested object
 */
export function hasNestedValue(obj: Record<string, unknown>, path: string): boolean {
  return getNestedValue(obj, path) !== undefined;
}

/**
 * Convert a dot notation path to JSON pointer format
 */
export function toJsonPointer(path: string): string {
  if (path.startsWith('/')) {
    return path;
  }
  return '/' + path.split('.').filter(Boolean).join('/');
}

/**
 * Convert a JSON pointer to dot notation
 */
export function toDotNotation(path: string): string {
  if (!path.startsWith('/')) {
    return path;
  }
  return path.slice(1).split('/').filter(Boolean).join('.');
}
