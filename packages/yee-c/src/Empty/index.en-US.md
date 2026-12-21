---
category: Components
title: Empty
subtitle: Empty
group:
  title: Feedback
  order: 18
toc: 'content'
---

# Empty

Placeholder state for empty content, with a built-in simple SVG illustration and a default "No Data" description from locale.

## Code Demo

<code src="./demo/basic.tsx" title="Basic" description="Default empty state with built-in illustration and locale description"></code>
<code src="./demo/description.tsx" title="Description" description="Custom description text"></code>
<code src="./demo/custom-image.tsx" title="Image" description="Pass a custom image node"></code>
<code src="./demo/no-image.tsx" title="No image" description="Pass image={null} to hide the illustration"></code>
<code src="./demo/with-actions.tsx" title="With actions" description="Place action buttons below the description via children"></code>

## API

### EmptyProps

| Property | Type | Description | Default |
| --- | --- | --- | --- |
| prefixCls | `string` | Custom class name prefix | - |
| className | `string` | Custom root class name | - |
| style | `React.CSSProperties` | Custom root style | - |
| image | `React.ReactNode` | Image content, pass `null` to hide | Built-in simple illustration |
| description | `React.ReactNode` | Description text, pass `null` to hide | locale "No Data" |
| children | `React.ReactNode` | Footer action area below the description | - |
| data-* | `string` | - | Supports all data-* attributes, forwarded to root DOM element |
