---
category: Components
title: JsonViewer
subtitle: JSON Viewer
group:
  title: Data Display
  order: 23
toc: 'content'
---

# JsonViewer

A component for displaying JSON data in a tree structure.

## Code Demo

<code src="./demo/basic.tsx" title="Basic" description="Basic usage of JsonViewer"></code>
<code src="./demo/line-numbers.tsx" title="Line Numbers" description="A gutter with static line numbers and expand/collapse arrows on collapsible nodes"></code>
<code src="./demo/colors.tsx" title="Custom Colors" description="JsonViewer with custom colors"></code>
<code src="./demo/complex.tsx" title="Complex Data" description="Displaying complex nested data"></code>

## API

### JsonViewerProps

| Property | Type | Description | Default |
| --- | --- | --- | --- |
| prefixCls | `string` | Custom prefix class name | - |
| data | [JsonValue](#jsonvalue) | Data to display | - |
| className | `string` | Custom class name | - |
| style | `React.CSSProperties` | Custom style | - |
| showLineNumbers | `boolean` | Render a gutter on the left: static line numbers (numbered as if fully expanded, so they stay stable while collapsing) plus an expand/collapse arrow next to the start line of every collapsible node | `false` |
| defaultCollapsed | `boolean` | Collapse the root node initially; child nodes stay unrendered until expanded | `false` |
| expandDepth | `number` | Expand nodes up to this depth (0-based); nodes at or beyond it start collapsed. Leave undefined to expand everything | - |
| colors | `{ key?: string; array?: Array<string>; object?: Array<string>; string?: string; number?: string; boolean?: string; null?: string; undefined?: string }` | Custom colors. Scalar fields override the theme tokens; `object`/`array` accept up to five colors that cycle by depth | - |
| data-* | `string` | - | Supports all data-* attributes, forwarded to root DOM element |

### JsonValue

```ts
type JsonValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsonValue[]
  | { [key: string]: JsonValue };
```

### InternalJsonViewer

Internal interface used for recursive rendering.

| Property | Type | Description | Default |
| --- | --- | --- | --- |
| depth | `number` | Current depth level | - |
| name | `string` | Current level key | - |
| latest | `boolean` | Whether it is the last item | - |