---
category: Components
title: Empty
subtitle: 空状态
group:
  title: 反馈
  order: 18
toc: 'content'
---

# Empty 空状态

表示当前无内容时的占位状态，内置简约 SVG 插画与「暂无数据」默认文案。

## 代码演示

<code src="./demo/basic.tsx" title="基础用法" description="默认的空状态，使用内置插画与 locale 默认文案"></code>
<code src="./demo/description.tsx" title="自定义描述" description="自定义空状态文案"></code>
<code src="./demo/custom-image.tsx" title="自定义插画" description="传入自定义插画节点"></code>
<code src="./demo/no-image.tsx" title="无插画" description="传 image={null} 隐藏插画"></code>
<code src="./demo/with-actions.tsx" title="带操作" description="通过 children 在空状态下方放置操作按钮"></code>

## API

### EmptyProps

| 属性名 | 类型 | 描述 | 默认值 |
| --- | --- | --- | --- |
| prefixCls | `string` | 自定义类名前缀 | - |
| className | `string` | 自定义根类名 | - |
| style | `React.CSSProperties` | 自定义根样式 | - |
| image | `React.ReactNode` | 插画内容，传 `null` 隐藏插画 | 内置简约插画 |
| description | `React.ReactNode` | 描述文案，传 `null` 隐藏文案 | locale 中的「暂无数据」 |
| children | `React.ReactNode` | 底部操作区，位于文案下方 | - |
| data-* | `string` | - | 支持所有 data-* 属性，透传到组件根 DOM 元素 |
