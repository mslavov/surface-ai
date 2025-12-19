# Surface AI

A Next.js plugin for building LLM-generated interactive UIs. Surface AI enables AI models to create dynamic, data-bound user interfaces through a streaming component protocol.

## Installation

```bash
npm install surface-ai
```

**Requirements:** React 18+, Next.js 14+

## Quick Start

### 1. Initialize

```bash
npx surface-ai init
```

This creates:
- `app/api/surfaceai/route.ts` - API route
- `surfaceai.config.ts` - Configuration file
- Updates `.env.local` with API key placeholder

### 2. Configure

Edit `surfaceai.config.ts`:

```typescript
import { defineConfig } from 'surface-ai';

export default defineConfig({
  llm: {
    model: 'anthropic:claude-sonnet-4-20250514',
    // or 'openai:gpt-4o'
  },
  systemPrompt: `
    You are a helpful assistant that creates interactive UIs.
    Be concise and helpful.
  `,
});
```

### 3. Add API Key

Edit `.env.local`:

```env
ANTHROPIC_API_KEY=your-api-key-here
# or OPENAI_API_KEY=your-openai-key-here
```

### 4. Use Component

```tsx
// app/page.tsx
import { SurfaceAI } from 'surface-ai';

export default function Page() {
  return (
    <SurfaceAI
      initialMessage="Create a todo list for me"
      className="h-[500px]"
    />
  );
}
```

That's it! The AI will generate interactive UI components based on the message.

---

## Configuration

### Config File (`surfaceai.config.ts`)

```typescript
import { defineConfig } from 'surface-ai';

export default defineConfig({
  // LLM Configuration
  llm: {
    model: 'anthropic:claude-sonnet-4-20250514', // or 'openai:gpt-4o'
    apiKey: process.env.ANTHROPIC_API_KEY,       // Optional, defaults to env var
    temperature: 0.7,                            // Optional
    maxTokens: 4096,                             // Optional
  },

  // System prompt for the AI
  systemPrompt: 'Your custom instructions...',

  // Debug mode
  debug: false,
});
```

### SurfaceAI Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | - | Container className |
| `initialMessage` | `string` | - | Initial message to send |
| `initialData` | `Record<string, unknown>` | `{}` | Initial data model |
| `apiEndpoint` | `string` | `'/api/surfaceai'` | API endpoint |
| `headers` | `Record<string, string>` | `{}` | Custom headers |
| `components` | `Partial<ComponentCatalog>` | - | Custom components |
| `onError` | `(error: Error) => void` | - | Error callback |
| `onLoadingChange` | `(loading: boolean) => void` | - | Loading callback |
| `renderLoading` | `() => ReactNode` | - | Custom loading UI |
| `renderError` | `(error) => ReactNode` | - | Custom error UI |
| `renderEmpty` | `() => ReactNode` | - | Custom empty state |
| `debug` | `boolean` | `false` | Debug logging |

---

## Custom Components

Register custom components via the `components` prop:

```tsx
import { SurfaceAI, type CatalogComponentProps } from 'surface-ai';
import { LineChart } from '@tremor/react';

// Define a custom Chart component
function ChartComponent({ props, resolveBoundValue }: CatalogComponentProps) {
  const data = resolveBoundValue(props.data) as Array<Record<string, unknown>>;
  const title = resolveBoundValue(props.title) as string;

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-medium mb-4">{title}</h3>
      <LineChart data={data} index="date" categories={['value']} />
    </div>
  );
}

// Use custom components
export default function Page() {
  return (
    <SurfaceAI
      initialMessage="Show me a chart of sales data"
      components={{
        Chart: ChartComponent,
      }}
    />
  );
}
```

### CatalogComponentProps Interface

```typescript
interface CatalogComponentProps<P = unknown> {
  id: string;
  weight?: number;
  props: P;
  renderChild: (childId: string) => ReactNode;
  renderChildren: (childrenRef: ChildrenRef) => ReactNode;
  resolveBoundValue: <T>(bound: BoundValue<T> | undefined) => T | undefined;
  handleAction: (action: Action, componentId: string) => Promise<unknown>;
  setData: (path: string, value: unknown) => void;
}
```

---

## Built-in Components

Surface AI includes 18 built-in components:

### Layout
- `Row` - Horizontal flex container
- `Column` - Vertical flex container
- `Card` - Card with optional header/footer
- `List` - List with template rendering
- `Divider` - Horizontal divider
- `Modal` - Modal dialog

### Text & Display
- `Text` - Text with variants (heading, body, caption, code)
- `Badge` - Status badge
- `Image` - Image with alt text

### Input
- `Button` - Button with actions
- `TextField` - Text input with data binding
- `TextArea` - Multi-line text input
- `Select` - Dropdown select
- `Checkbox` - Checkbox with label
- `RadioGroup` - Radio button group

### Feedback
- `Alert` - Alert messages (info, success, warning, error)
- `Progress` - Progress bar
- `Skeleton` - Loading skeleton

---

## Theming

Surface AI uses Tailwind CSS. Components inherit your app's Tailwind configuration.

Import the default styles in your layout:

```tsx
import 'surface-ai/styles.css';
```

Or skip the import and components will use your existing Tailwind classes.

---

## LLM Providers

### Anthropic (Default)

```typescript
// surfaceai.config.ts
export default defineConfig({
  llm: {
    model: 'anthropic:claude-sonnet-4-20250514',
  },
});
```

Set `ANTHROPIC_API_KEY` in `.env.local`.

### OpenAI

```typescript
// surfaceai.config.ts
export default defineConfig({
  llm: {
    model: 'openai:gpt-4o',
  },
});
```

Set `OPENAI_API_KEY` in `.env.local`.

---

## TypeScript Support

Surface AI is fully typed. Import types as needed:

```typescript
import type {
  SurfaceAIConfig,
  SurfaceAIProps,
  ComponentCatalog,
  CatalogComponentProps,
  BoundValue,
  Action,
  UIMessage,
} from 'surface-ai';
```

---

## License

MIT
