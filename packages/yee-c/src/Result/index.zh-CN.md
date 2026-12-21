---
category: Components
title: Result
subtitle: 结果
group:
  title: 反馈
  order: 32
toc: 'content'
---

# Result 结果

用于反馈一系列操作任务的处理结果，内置 4 种状态图标与 403/404/500 页面码展示。

## 代码演示

<code src="./demo/basic.tsx" title="基础用法" description="成功状态 + 标题 + 副标题 + 操作按钮"></code>
<code src="./demo/statuses.tsx" title="状态一览" description="全部 7 种内置状态的展示效果"></code>
<code src="./demo/custom-icon.tsx" title="自定义图标" description="传入自定义图标节点替换内置图标"></code>
<code src="./demo/with-content.tsx" title="附加内容" description="通过 children 展示错误详情等附加信息"></code>

## API

### ResultProps

| 属性名 | 类型 | 描述 | 默认值 |
| --- | --- | --- | --- |
| prefixCls | `string` | 自定义类名前缀 | - |
| className | `string` | 自定义根类名 | - |
| style | `React.CSSProperties` | 自定义根样式 | - |
| status | `'success' \| 'error' \| 'info' \| 'warning' \| '404' \| '403' \| '500'` | 结果状态，决定内置图标及颜色 | `info` |
| icon | `React.ReactNode` | 自定义图标节点，替换内置图标并继承状态色，传 `null` 隐藏图标区 | 按 status 内置图标 |
| title | `React.ReactNode` | 主标题 | - |
| subTitle | `React.ReactNode` | 副标题 | - |
| extra | `React.ReactNode` | 操作区，通常为按钮组 | - |
| children | `React.ReactNode` | 操作区下方的附加内容 | - |
| data-* | `string` | - | 支持所有 data-* 属性，透传到组件根 DOM 元素 |
