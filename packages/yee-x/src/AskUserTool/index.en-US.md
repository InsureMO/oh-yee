---
category: Components
title: AskUserTool
subtitle: AskUserTool
group:
  title: 对话
  order: 4
toc: 'content'
---

## AskUserTool
A tool card the agent uses to collect input mid-run: each question carries a header tag, an option list (label + description) and a free-text "Other" row; single-select options render as radios (re-click to deselect), multi-select as checkboxes. Multiple questions render as horizontal tabs showing one at a time; a fresh single-select pick advances to the next tab and answered tabs get a check mark. The panel submits once every question is answered, then collapses into a per-question answer summary with optional undo. A lone single-select question answers on pick (no submit button); the Other row commits on Enter.

### 代码示例
<code src="./demo/basic.tsx" title="Basic usage" description="Answer-on-pick, single-select, multi-select and free text"></code>
<code src="./demo/answered.tsx" title="Answered" description="Controlled <i>answered</i> with undo"></code>

### API

### AskUserOption / AskUserAnswer / AskUserAnswers

| Type |
|------|
| `{ value?, label, description? }` |
| `string \| string[]` |
| `Record<string, AskUserAnswer>` |

### AskUserToolSemanticType

| Type |
|------|
| `'root' \| 'head' \| 'tabs' \| 'tab' \| 'body' \| 'question' \| 'question-header' \| 'question-title' \| 'options' \| 'option' \| 'option-label' \| 'option-description' \| 'other' \| 'actions' \| 'submit' \| 'answered' \| 'answered-question' \| 'answer'` |

### AskUserQuestion

| property | type | description | default |
|------------|------------------|------------|---------|
| key | `string` | Key in the answers map | index |
| header | `React.ReactNode` | Tag rendered above the question | |
| question | `React.ReactNode` | The question itself | |
| options | `AskUserOption[]` | Option list | |
| multiSelect | `boolean` | Several picks allowed; the answer becomes `string[]` | `false` |
| allowOther | `boolean` | Adds a free-text row | `false` |

### AskUserToolProps

| property | type | description | default |
|------------|------------------|------------|---------|
| prefixCls | `string` | Customize class name prefix | `yee-ask-user-tool` |
| className / style | - | Customize root class/style | |
| classNames / styles | `Partial<Record<AskUserToolSemanticType, …>>` | Semantic class names/styles | |
| questions | `AskUserQuestion[]` | Questions to ask | |
| onSubmit | `(answers) => void` | Submit callback; answers are keyed by question key | |
| answered | `AskUserAnswers \| null` | Controlled answered state | |
| onUndo | `() => void` | Renders undo on the answered block when provided; in uncontrolled mode undo reopens the panel (draft selections kept), controlled mode waits for the answered prop to clear | |
| locale | `AskUserToolLocale` | Overrides for built-in labels | |

### AskUserToolLocale

| property | type | default |
|------------|------------------|---------|
| title | `string` | `Agent needs your input` |
| other | `string` | `Other` |
| otherPlaceholder | `string` | `Type your own answer…` |
| submit | `string` | `Submit` |
| undo | `string` | `Undo` |
