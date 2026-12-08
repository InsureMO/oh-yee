---
title: Quick Start
order: 1
nav:
  title: Guide
  order: 1
---

# Quick Start

yee-x is a React component library designed specifically for AI applications. This guide will help you get started quickly.

## Installation

### Requirements

- Node.js >= 16
- React >= 18.0.0
- TypeScript >= 4.5 (optional, but recommended)

### Install via Package Manager

```bash
# Using npm
npm install @rainbow-oh/yee-x

# Using yarn
yarn add yee-x

# Using pnpm
pnpm add yee-x
```

## Motion

Components ship unified micro-animations (hover feedback, state transitions, entrance fades). Durations and easings resolve through `--yee-motion-*` CSS variables with identical built-in fallbacks. The library output contains no declaration layer — declare the variables in your global CSS to retune globally:

```css
:root {
  --yee-motion-duration-fast: 0.15s; /* hover / press feedback */
  --yee-motion-duration-normal: 0.2s; /* state switches, icon swaps */
  --yee-motion-duration-slow: 0.3s; /* width / position layout transitions */
  --yee-motion-duration-loop: 1s; /* looping indicators (spin period) */
  --yee-motion-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --yee-motion-ease-in-out: cubic-bezier(0.645, 0.045, 0.355, 1);
}
```

Components respect the OS reduced-motion setting (`prefers-reduced-motion: reduce`): animations finish instantly when enabled; the JS-driven Flow typing animation short-circuits as well.

## Next Steps

- Check [Components](/components) for all available components
- Read [FAQ](/faq) for common questions
- Visit [Resources](/resources) for more learning materials
- Join [Contributing](/contributing) to help improve yee-x

## Need Help?

If you encounter any issues:

- Check [FAQ](/faq)
- Submit an [Issue](https://github.com/insureMO/oh-yee/issues)
- Join [Discussions](https://github.com/insureMO/oh-yee/discussions)
