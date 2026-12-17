---
category: Components
title: JsonViewer
subtitle: JSON查看器
group:
  title: 数据展示
  order: 23
toc: 'content'
---

# JsonViewer JSON查看器

用于以树形结构显示JSON数据的组件。

## 代码演示

<code src="./demo/basic.tsx" title="基础用法" description="JsonViewer的基础用法"></code>
<code src="./demo/line-numbers.tsx" title="行号外壳" description="左侧显示静态行号，可折叠节点的起始行带展开/收起箭头"></code>
<code src="./demo/colors.tsx" title="自定义颜色" description="自定义颜色的JsonViewer"></code>
<code src="./demo/complex.tsx" title="复杂数据" description="显示复杂的嵌套数据"></code>

## API

### JsonViewerProps

| 属性名 | 类型 | 描述 | 默认值 |
| --- | --- | --- | --- |
| prefixCls | `string` | 自定义前缀类名 | - |
| data | [JsonValue](#jsonvalue) | 显示数据 | - |
| className | `string` | 自定义类名 | - |
| style | `React.CSSProperties` | 自定义样式 | - |
| showLineNumbers | `boolean` | 显示行号外壳：左侧为静态行号（按完全展开编号，折叠时保持稳定），可折叠节点的起始行右侧带展开/收起箭头按钮 | `false` |
| defaultCollapsed | `boolean` | 初始是否折叠根节点，子节点在展开前不渲染 | `false` |
| expandDepth | `number` | 默认展开深度（0 开始），达到该深度的节点初始折叠。不传则全部展开 | - |
| colors | `{ key?: string; array?: Array<string>; object?: Array<string>; string?: string; number?: string; boolean?: string; null?: string; undefined?: string }` | 自定义颜色。标量字段覆盖主题 token；`object`/`array` 接受最多五个颜色按层级循环 | - |
| data-* | `string` | - | 支持所有 data-* 属性，透传到组件根 DOM 元素 |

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

用于递归渲染的内部接口。

| 属性名 | 类型 | 描述 | 默认值 |
| --- | --- | --- | --- |
| depth | `number` | 当前层级 | - |
| name | `string` | 当前层级的key | - |
| latest | `boolean` | 是否是最后一项 | - |