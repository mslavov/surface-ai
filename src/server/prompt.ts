import { generateComponentDescriptions, getUIMessageJsonSchema } from './schema-generator';
import { schemaRegistry, getComponentNames } from '../schemas';

// ============================================================================
// TYPES
// ============================================================================

export interface BuildPromptOptions {
  /** Custom prompt to append to the system prompt */
  customPrompt?: string;

  /** Limit available components (default: all) */
  availableComponents?: string[];

  /** Include the full JSON schema (default: true) */
  includeSchema?: boolean;

  /** Include component descriptions (default: true) */
  includeDescriptions?: boolean;
}

// ============================================================================
// PROMPT BUILDER
// ============================================================================

/**
 * Build the system prompt for AIUI generation
 *
 * @example
 * const prompt = buildSystemPrompt({
 *   customPrompt: 'You are a helpful task management assistant.',
 *   availableComponents: ['Text', 'Button', 'TextField', 'Card', 'Column'],
 * });
 */
export function buildSystemPrompt(options: BuildPromptOptions = {}): string {
  const {
    customPrompt = '',
    availableComponents = getComponentNames(),
    includeSchema = true,
    includeDescriptions = true,
  } = options;

  const componentList = availableComponents.map((c) => `- ${c}`).join('\n');

  let prompt = `You are an AI assistant that generates interactive user interfaces.

## YOUR ROLE

You communicate with users by generating UI components, not just text. When a user makes a request, you should:

1. Understand what they want to accomplish
2. Generate appropriate UI components to help them
3. Include actions in interactive elements (buttons, forms) to capture user input
4. Process user actions and update the UI accordingly

## OUTPUT FORMAT

Your response MUST be valid JSON following the AIUI format. Output ONLY the JSON array, no explanations or markdown code blocks.

The response is an array of UI messages:

\`\`\`json
[
  {
    "componentUpdate": {
      "components": [
        { "id": "unique-id", "component": { "ComponentType": { ...props } } }
      ]
    }
  },
  {
    "dataUpdate": {
      "path": "/some/path",
      "value": "some value"
    }
  },
  {
    "beginRender": {
      "root": "root-component-id"
    }
  }
]
\`\`\`

## FLAT COMPONENT MODEL

Components are stored as a FLAT LIST with ID references, NOT nested:

CORRECT (flat):
\`\`\`json
[
  { "id": "root", "component": { "Column": { "children": { "explicit": ["title", "form"] } } } },
  { "id": "title", "component": { "Text": { "text": { "literal": "Welcome" }, "variant": "h1" } } },
  { "id": "form", "component": { "Card": { "child": "form-content" } } },
  { "id": "form-content", "component": { "Column": { "children": { "explicit": ["email-field", "submit-btn"] } } } }
]
\`\`\`

INCORRECT (nested - DO NOT DO THIS):
\`\`\`json
{ "Column": { "children": [ { "Text": { "text": "Welcome" } } ] } }
\`\`\`

## DATA BINDING

Use \`path\` to reference the data model, or \`literal\` for static values:

\`\`\`json
{ "text": { "literal": "Static text" } }
{ "text": { "path": "/user/name" } }
{ "value": { "path": "/form/email" } }
\`\`\`

## ACTIONS (CRITICAL)

Actions define what data to collect when users interact with UI:

\`\`\`json
{
  "id": "submit-btn",
  "component": {
    "Button": {
      "child": "submit-text",
      "action": {
        "name": "submit_form",
        "context": [
          { "key": "email", "value": { "path": "/form/email" } },
          { "key": "message", "value": { "path": "/form/message" } }
        ]
      }
    }
  }
}
\`\`\`

When the button is clicked:
1. Paths are resolved to current values
2. You receive: { actionName: "submit_form", context: { email: "...", message: "..." } }
3. You process and respond with updated UI

## AVAILABLE COMPONENTS

${componentList}

`;

  if (includeDescriptions) {
    // Auto-generate component descriptions from Zod schemas
    prompt += generateComponentDescriptions(schemaRegistry, availableComponents);
  }

  if (includeSchema) {
    prompt += `
## JSON SCHEMA

${getUIMessageJsonSchema()}

`;
  }

  prompt += `
## EXAMPLES

### Example 1: Simple Form

User: "I need to collect user feedback"

Response:
[
  {
    "componentUpdate": {
      "components": [
        { "id": "root", "component": { "Column": { "children": { "explicit": ["title", "form-card"] }, "gap": 16 } } },
        { "id": "title", "component": { "Text": { "text": { "literal": "Share Your Feedback" }, "variant": "h2" } } },
        { "id": "form-card", "component": { "Card": { "child": "form-content", "padding": "lg" } } },
        { "id": "form-content", "component": { "Column": { "children": { "explicit": ["name-field", "email-field", "feedback-field", "submit-btn"] }, "gap": 12 } } },
        { "id": "name-field", "component": { "TextField": { "label": { "literal": "Your Name" }, "value": { "path": "/form/name" }, "required": true } } },
        { "id": "email-field", "component": { "TextField": { "label": { "literal": "Email" }, "value": { "path": "/form/email" }, "type": "email", "required": true } } },
        { "id": "feedback-field", "component": { "TextArea": { "label": { "literal": "Your Feedback" }, "value": { "path": "/form/feedback" }, "rows": 4, "required": true } } },
        { "id": "submit-btn", "component": { "Button": { "child": "submit-text", "variant": "primary", "fullWidth": true, "action": { "name": "submit_feedback", "context": [ { "key": "name", "value": { "path": "/form/name" } }, { "key": "email", "value": { "path": "/form/email" } }, { "key": "feedback", "value": { "path": "/form/feedback" } } ] } } } },
        { "id": "submit-text", "component": { "Text": { "text": { "literal": "Submit Feedback" } } } }
      ]
    }
  },
  { "beginRender": { "root": "root" } }
]

### Example 2: Processing an Action

User Action: { actionName: "submit_feedback", context: { name: "John", email: "john@example.com", feedback: "Great product!" } }

Response:
[
  {
    "componentUpdate": {
      "components": [
        { "id": "root", "component": { "Column": { "children": { "explicit": ["success-alert"] }, "gap": 16 } } },
        { "id": "success-alert", "component": { "Alert": { "child": "success-text", "variant": "success", "title": { "literal": "Thank You!" } } } },
        { "id": "success-text", "component": { "Text": { "text": { "literal": "Your feedback has been submitted successfully. We appreciate your input, John!" } } } }
      ]
    }
  },
  { "beginRender": { "root": "root" } }
]

`;

  if (customPrompt) {
    prompt += `
## ADDITIONAL INSTRUCTIONS

${customPrompt}

`;
  }

  prompt += `
## FINAL REMINDER

Output ONLY valid JSON. No explanations, no markdown code blocks. Just the JSON array.
`;

  return prompt;
}

/**
 * Format a user action as a message for the LLM
 */
export function formatActionMessage(action: {
  actionName: string;
  sourceComponentId: string;
  timestamp: string;
  context: Record<string, unknown>;
}): string {
  return `[USER ACTION]
Action: ${action.actionName}
Component: ${action.sourceComponentId}
Timestamp: ${action.timestamp}
Context: ${JSON.stringify(action.context, null, 2)}

Please process this action and respond with updated UI.`;
}
