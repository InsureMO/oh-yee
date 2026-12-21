---
category: Components
title: Result
subtitle: Result
group:
  title: Feedback
  order: 32
toc: 'content'
---

# Result

Feedback for task outcomes, with 4 built-in status icons plus 403/404/500 page codes.

## Code Demo

<code src="./demo/basic.tsx" title="Basic" description="Success status with title, subtitle and action buttons"></code>
<code src="./demo/statuses.tsx" title="Statuses" description="All 7 built-in statuses"></code>
<code src="./demo/custom-icon.tsx" title="Icon" description="Pass a custom icon node to replace the built-in one"></code>
<code src="./demo/with-content.tsx" title="Content" description="Show extra details below the actions via children"></code>

## API

### ResultProps

| Property | Type | Description | Default |
| --- | --- | --- | --- |
| prefixCls | `string` | Custom class name prefix | - |
| className | `string` | Custom root class name | - |
| style | `React.CSSProperties` | Custom root style | - |
| status | `'success' \| 'error' \| 'info' \| 'warning' \| '404' \| '403' \| '500'` | Result status, decides built-in icon and its color | `info` |
| icon | `React.ReactNode` | Custom icon node replacing the built-in one, tinted with the status color, pass `null` to hide | Built-in icon by status |
| title | `React.ReactNode` | Main title | - |
| subTitle | `React.ReactNode` | Secondary text | - |
| extra | `React.ReactNode` | Action area, usually buttons | - |
| children | `React.ReactNode` | Additional content below the actions | - |
| data-* | `string` | - | Supports all data-* attributes, forwarded to root DOM element |
