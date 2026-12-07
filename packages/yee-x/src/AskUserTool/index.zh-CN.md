---
category: Components
title: AskUserTool
subtitle: 问答面板
group:
  title: 对话
  order: 4
toc: 'content'
---

## AskUserTool 问答面板
Agent 执行中向用户收集输入的工具卡：每个问题可带头部标签、选项列表（label + 说明）与自由输入（Other）；单选题选项用 Radio（再点一次可取消），多选题用 Checkbox。多个问题以水平标签页切换，一次展示一个，单选题新作答后自动切到下一题，已答标签打勾；全部问题作答后提交，收起为逐题的答案摘要，支持 `onUndo` 撤销复开。只有一个单选问题时，点击选项即提交（不渲染提交按钮）；Other 行按 Enter 提交。

### 代码示例
<code src="./demo/basic.tsx" title="基础使用" description="单问题选中即答、单选、多选与自由输入"></code>
<code src="./demo/answered.tsx" title="已回答" description="受控 <i>answered</i> 与撤销"></code>

### API

### AskUserOption / AskUserAnswer / AskUserAnswers

| 类型 |
|------|
| `{ value?, label, description? }` |
| `string \| string[]` |
| `Record<string, AskUserAnswer>` |

### AskUserToolSemanticType

| 类型 |
|------|
| `'root' \| 'head' \| 'tabs' \| 'tab' \| 'body' \| 'question' \| 'question-header' \| 'question-title' \| 'options' \| 'option' \| 'option-label' \| 'option-description' \| 'other' \| 'actions' \| 'submit' \| 'answered' \| 'answered-question' \| 'answer'` |

### AskUserQuestion

| 属性名 | 类型 | 描述 | 默认值 |
|------------|------------------|------------|---------|
| key | `string` | 答案 map 的键 | 索引 |
| header | `React.ReactNode` | 问题上方标签 | |
| question | `React.ReactNode` | 问题内容 | |
| options | `AskUserOption[]` | 选项列表 | |
| multiSelect | `boolean` | 多选，答案为 `string[]` | `false` |
| allowOther | `boolean` | 追加自由输入行 | `false` |

### AskUserToolProps

| 属性名 | 类型 | 描述 | 默认值 |
|------------|------------------|------------|---------|
| prefixCls | `string` | 自定义类名前缀 | `yee-ask-user-tool` |
| className / style | - | 自定义根类名/样式 | |
| classNames / styles | `Partial<Record<AskUserToolSemanticType, …>>` | 语义化类名/样式 | |
| questions | `AskUserQuestion[]` | 问题列表 | |
| onSubmit | `(answers) => void` | 提交回调，`answers` 按问题 key 收集 | |
| answered | `AskUserAnswers \| null` | 受控已回答状态 | |
| onUndo | `() => void` | 提供后在答案区渲染撤销按钮；非受控模式撤销会复开面板（保留草稿选择），受控模式由消费方清除 answered | |
| locale | `AskUserToolLocale` | 内置文案覆盖 | |

### AskUserToolLocale

| 属性名 | 类型 | 默认值 |
|------------|------------------|---------|
| title | `string` | `Agent needs your input` |
| other | `string` | `Other` |
| otherPlaceholder | `string` | `Type your own answer…` |
| submit | `string` | `Submit` |
| undo | `string` | `Undo` |
