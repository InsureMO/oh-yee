# @rainbow-oh/yee-x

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
