# @rainbow-oh/yee-x

## 0.8.4

### Patch Changes

- feat(ElementInspector): 新增源码定位 Vite 插件，跳转精确到原始行列
  - 新增 `@rainbow-oh/yee-x/element-inspector-source-location-plugin` 子路径导出（Vite 7/8 + @vitejs/plugin-react 6+）：利用 oxc JSX 转换内嵌在 `jsxDEV()` 调用里的原始源坐标，通过 `react/jsx-dev-runtime` 虚拟 shim 把 `data-inspector-path/line/column`（绝对路径 + 原始行列）写进 DOM 元素——ElementInspector 的 Jump to source / Copy location 从"转换后近似行号"升级为"零漂移精确位置"，且不再需要 `projectRoot`
  - 点击未被标注的库组件时，harvest 自动向上找最近的已标注祖先，落回调用方的应用代码（此前会落进库源码）
  - 支持排除项（`exclude`: 字符串子串 / 正则），workspace alias 场景可排除库源码路径
  - 仅 dev server 生效（`apply: 'serve'`），生产构建不加载、零产物

## 0.8.3

### Patch Changes

- fix(ElementInspector): dev 体验修复
  - macOS 下默认快捷键 Alt+E 失效（Option 组合键是死键，增加 event.code 兜底）
  - 复制后自动关闭的残留定时器会误关下一次拾取的 popover；复制状态残留到新 popover
  - 取消激活后 popover 无法关闭（激活关闭时同步清空 popover/右键菜单）
  - openInViteDevServer 在中间件 404/500 时不再静默失败，回落 vscode://
  - React 19 栈帧解析跳过 dev server 打包产物（umi.js/bundle.js/Next chunks/HMR），不再产出打不开的跳转路径（此前 dumi 站点 Jump to source 会报 path does not exist）
  - 修正 editorOpener JSDoc 与实现不一致、移除对不存在的 source plugin 的引用；补充中文文档源码定位说明
  - 新增 element-inspector.test.tsx：23 个用例覆盖纯函数层与组件交互（快捷键、Escape 分级回退、拾取、右键菜单、stale timer 回归等）

- feat: update ElementInspector and related components with improved functionality and tests

## 0.8.2

### Patch Changes

- feat: enhance motion effects across components

## 0.8.1

### Patch Changes

- Refactor styles across multiple components to use new color variables and improve consistency

## 0.8.0

### Minor Changes

- feat: add AskUserTool component for interactive user input collection
- feat(yee-x): add AskUserTool question panel component
  - 多问题以水平 Tabs 切换，单选新作答自动前进、已答标签打勾；选项用 Radio（可再点取消）/ Checkbox
  - 只有一个单选问题时选中即答（无提交按钮）；Other 自由输入按 Enter 提交（IME 组合中不触发）
  - 提交后收起为逐题答案摘要（问题灰标签、答案蓝标签），支持 onUndo 撤销复开

## 0.7.2

### Patch Changes

- `History` 的 `triggerProps` 类型收窄为 `Omit<TriggerProps, 'popup' | 'children'>`——popup/children 由组件内部渲染（接口文档已如此声明），消费端只传 `popupClassName` 等配置项不再报 TS2739。

## 0.7.1

### Patch Changes

- fix: prevent event bubbling for menu actions in App component
- History: stop row-menu clicks from selecting the row. The per-row dropdown menu renders into a
  portal, but its item clicks still bubbled through the React tree back to the host row's onClick,
  so Rename/Clear/Export/Delete also fired onItemClick and opened that session (Delete even
  reopened the deleted row). Popup content is now wrapped in an event-stopping container.

## 0.7.0

### Minor Changes

- feat(artifact-card): add ArtifactCard component with group support, demo, and documentation

## 0.6.0

### Minor Changes

- c9084d1: feat(yee-x): add ModelPicker and PromptLibrary components

## 0.5.0

### Minor Changes

- 734d894: feat(yee-x): add AgentTasks, AgentTimeline, ApprovalCard, Citations, InlineDiff, MessageActions components; export PlanCard, Thinking, ToolCall

## 0.4.0

### Minor Changes

- 4850238: feat(Workflow): add workflow canvas component for AI workflow orchestration

## 0.3.2

### Patch Changes

- e159a00: enhance type safety in interfaces, and improve error handling in IndepWin

## 1.0.0

### Patch Changes

- Updated dependencies [745d0ca]
  - @rainbow-oh/yee-c@0.5.0

## 0.3.1

### Patch Changes

- 26f6c77: update ElementInspector

## 0.3.0

### Minor Changes

- 979787d: feat: add ElementInspector component for development tooling

## 0.2.0

### Patch Changes

- Updated dependencies [eb7e647]
  - @rainbow-oh/yee-c@0.2.0
