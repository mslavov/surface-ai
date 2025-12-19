/**
 * All available component type names
 */
export const COMPONENT_TYPES = [
  'Text',
  'Button',
  'TextField',
  'TextArea',
  'Card',
  'Row',
  'Column',
  'List',
  'Select',
  'Checkbox',
  'RadioGroup',
  'Image',
  'Divider',
  'Modal',
  'Badge',
  'Alert',
  'Progress',
  'Skeleton',
] as const;

export type ComponentTypeName = (typeof COMPONENT_TYPES)[number];

/**
 * Default API endpoint for AIUI requests
 */
export const DEFAULT_API_ENDPOINT = '/api/aiui';

/**
 * Default max tokens for LLM responses
 */
export const DEFAULT_MAX_TOKENS = 4096;

/**
 * Default temperature for LLM generation
 */
export const DEFAULT_TEMPERATURE = 0.7;
