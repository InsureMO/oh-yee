---
title: 快速开始
order: 1
nav:
  title: 指南
  order: 1
---

# 快速开始

yee-x 是一个专为 AI 应用设计的 React 组件库，本指南将帮助你快速上手。

## 安装

### 环境要求

- Node.js >= 16
- React >= 18.0.0
- TypeScript >= 4.5 (可选，但推荐)

### 使用包管理器安装

```bash
# 使用 npm
npm install @rainbow-oh/yee-x

# 使用 yarn
yarn add yee-x

# 使用 pnpm
pnpm add yee-x
```

## 样式定制

### 使用 CSS 变量

yee-x 支持通过 CSS 变量自定义主题：

```css
:root {
  --yee-primary-color: #1890ff;
  --yee-text-color: #333;
  --yee-bg-color: #fff;
  --yee-border-radius: 8px;
  --yee-font-size: 14px;
}
```

### 自定义样式

你也可以通过 className 或 style 属性自定义样式：

```pure_tsx
function App() {
  return (
    <Bubble
      content="自定义样式的气泡"
      className="my-custom-bubble"
      style={{ backgroundColor: '#f0f0f0' }}
    />
  );
}
```

## 动效（Motion）

yee-x 组件内置统一的微动画（hover 反馈、状态切换、进场浮现等），时长与缓动曲线全部走 `--yee-motion-*` CSS 变量并带同值兜底。库产物不包含声明层，想全局调速或统一曲线时，在业务全局样式里声明同名变量即可：

```css
:root {
  --yee-motion-duration-fast: 0.15s; /* hover / press 反馈 */
  --yee-motion-duration-normal: 0.2s; /* 状态切换、图标交换 */
  --yee-motion-duration-slow: 0.3s; /* 宽度、位移类布局过渡 */
  --yee-motion-duration-loop: 1s; /* 循环指示（spin 周期） */
  --yee-motion-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --yee-motion-ease-in-out: cubic-bezier(0.645, 0.045, 0.355, 1);
}
```

组件遵循系统减弱动态效果设置（`prefers-reduced-motion: reduce`）：开启后组件自身动画瞬时完成；JS 驱动的 Flow 打字动画同样自动短路。

## TypeScript 支持

yee-x 使用 TypeScript 编写，提供完整的类型定义：

```pure_tsx
import type { BubbleProps, MarkdownProps } from '@rainbow-oh/yee-x';

const bubbleProps: BubbleProps = {
  content: 'Hello',
  role: 'assistant',
};
```

## 下一步

- 查看 [组件文档](/components) 了解所有可用组件
- 阅读 [常见问题](/faq) 解决常见问题
- 查看 [资源](/resources) 获取更多学习资料
- 参与 [贡献](/contributing) 一起完善 yee-x

## 需要帮助？

如果你在使用过程中遇到问题：

- 查看 [常见问题](/faq)
- 提交 [Issue](https://github.com/insureMO/oh-yee/issues)
- 参与 [讨论](https://github.com/insureMO/oh-yee/discussions)
