import { z } from 'zod';
import zodToJsonSchema from 'zod-to-json-schema';
import type { SchemaRegistry, ComponentCategory } from '../schemas/registry';

// ============================================================================
// TYPES
// ============================================================================

interface JsonSchemaProperty {
  type?: string;
  enum?: string[];
  anyOf?: unknown[];
  oneOf?: unknown[];
  description?: string;
  properties?: Record<string, JsonSchemaProperty>;
  items?: JsonSchemaProperty;
  [key: string]: unknown;
}

interface JsonSchema {
  type?: string;
  properties?: Record<string, JsonSchemaProperty>;
  required?: string[];
  description?: string;
  [key: string]: unknown;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Format a property type for human-readable display
 */
function formatPropType(prop: JsonSchemaProperty): string {
  // Handle enums
  if (prop.enum) {
    return prop.enum.map((v) => `"${v}"`).join(' | ');
  }

  // Handle unions (anyOf/oneOf) - typically BoundValue
  if (prop.anyOf || prop.oneOf) {
    const schemas = prop.anyOf || prop.oneOf;
    // Check if it looks like a BoundValue pattern
    const hasLiteral = schemas?.some((s: any) => s.properties?.literal);
    const hasPath = schemas?.some((s: any) => s.properties?.path);
    if (hasLiteral && hasPath) {
      return 'BoundValue';
    }
    return 'union';
  }

  // Handle arrays
  if (prop.type === 'array') {
    if (prop.items) {
      const itemType = formatPropType(prop.items);
      return `${itemType}[]`;
    }
    return 'array';
  }

  // Handle objects
  if (prop.type === 'object') {
    // Check for ChildrenRef pattern
    if (prop.properties?.explicit || prop.properties?.template) {
      return 'ChildrenRef';
    }
    // Check for Action pattern
    if (prop.properties?.name && prop.properties?.context) {
      return 'Action';
    }
    return 'object';
  }

  // Handle union types in type field
  if (Array.isArray(prop.type)) {
    return prop.type.join(' | ');
  }

  return prop.type || 'unknown';
}

/**
 * Get the description from a schema (Zod's .describe())
 */
function getSchemaDescription(schema: z.ZodTypeAny): string {
  const def = schema._def as { description?: string };
  return def.description || '';
}

// ============================================================================
// COMPONENT DESCRIPTION GENERATOR
// ============================================================================

/**
 * Generate a human-readable description for a single component
 */
function formatComponentDescription(
  name: string,
  schema: z.ZodTypeAny
): string {
  const jsonSchema = zodToJsonSchema(schema, {
    $refStrategy: 'none',
    target: 'jsonSchema7',
  }) as JsonSchema;

  const componentDesc = getSchemaDescription(schema);
  const props = jsonSchema.properties || {};
  const required = jsonSchema.required || [];

  const propList = Object.entries(props)
    .map(([propName, propDef]) => {
      const isRequired = required.includes(propName);
      const type = formatPropType(propDef);
      const desc = propDef.description ? ` - ${propDef.description}` : '';
      return `${propName}${isRequired ? '' : '?'} (${type})${desc}`;
    })
    .join(', ');

  return `- **${name}**: ${componentDesc}. Props: ${propList}`;
}

/**
 * Generate component descriptions grouped by category
 */
export function generateComponentDescriptions(
  registry: SchemaRegistry,
  availableComponents?: string[]
): string {
  const categories: Record<ComponentCategory, string[]> = {
    layout: [],
    'text-display': [],
    input: [],
    feedback: [],
    custom: [],
  };

  // Group components by category
  for (const [name, registration] of Object.entries(registry)) {
    if (availableComponents && !availableComponents.includes(name)) continue;

    const description = formatComponentDescription(name, registration.schema);
    categories[registration.category].push(description);
  }

  // Build markdown output
  let output = `
## Available Components

`;

  if (categories.layout.length) {
    output += `### Layout Components
${categories.layout.join('\n')}

`;
  }

  if (categories['text-display'].length) {
    output += `### Text & Display Components
${categories['text-display'].join('\n')}

`;
  }

  if (categories.input.length) {
    output += `### Input Components
${categories.input.join('\n')}

`;
  }

  if (categories.feedback.length) {
    output += `### Feedback Components
${categories.feedback.join('\n')}

`;
  }

  if (categories.custom.length) {
    output += `### Custom Components
${categories.custom.join('\n')}

`;
  }

  // Add key type patterns documentation
  output += `## Key Type Patterns

### BoundValue<T>
\`\`\`json
{ "literal": "static value" }
{ "path": "/data/model/path" }
{ "literal": "default", "path": "/may/not/exist" }
\`\`\`

### ChildrenRef
\`\`\`json
{ "explicit": ["child-id-1", "child-id-2"] }
{ "template": { "componentId": "template-id", "dataPath": "/items", "keyField": "id" } }
\`\`\`

### Action
\`\`\`json
{
  "name": "action_name",
  "context": [
    { "key": "fieldName", "value": { "path": "/form/field" } },
    { "key": "staticValue", "value": { "literal": "constant" } }
  ],
  "confirm": {
    "title": "Confirm?",
    "message": "Are you sure?"
  }
}
\`\`\`
`;

  return output;
}

// ============================================================================
// JSON SCHEMA GENERATOR
// ============================================================================

// Import UIMessageSchema from validator (lazy to avoid circular deps)
let cachedUIMessageJsonSchema: string | null = null;

/**
 * Generate the AIUI message JSON schema from UIMessageSchema
 * Lazily imports to avoid circular dependency issues
 */
export function getUIMessageJsonSchema(): string {
  if (cachedUIMessageJsonSchema) {
    return cachedUIMessageJsonSchema;
  }

  // Dynamic import to avoid circular dependency
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { UIMessageSchema } = require('./validator');

  const jsonSchema = zodToJsonSchema(z.array(UIMessageSchema), {
    $refStrategy: 'none',
    target: 'jsonSchema7',
    name: 'AIUI Message Array',
  });

  cachedUIMessageJsonSchema = JSON.stringify(jsonSchema, null, 2);
  return cachedUIMessageJsonSchema;
}

/**
 * Get the AIUI JSON schema as a string (for system prompt)
 * @deprecated Use getUIMessageJsonSchema() for dynamic generation
 */
export function getAIUIJsonSchema(): string {
  return getUIMessageJsonSchema();
}
