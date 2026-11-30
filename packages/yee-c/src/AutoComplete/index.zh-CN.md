---
category: Components
title: AutoComplete
subtitle: 自动完成
group:
  title: 数据录入
  order: 3
toc: 'content'
---

# AutoComplete 自动完成

输入时显示候选下拉，点击选项将值填入输入框。可包裹任意输入控件（Input、InputNumber、Input.TextArea），下拉行为通过原生事件冒泡驱动。

## 何时使用

- 需要一个带候选提示的输入框，用户可以自由输入。
- 数值输入框（InputNumber）需要从常用值中快速选择。
- 和 Select 的区别：AutoComplete 关键词是辅助输入，可自由输入；Select 是在限定选项中选择。

## 代码演示

<code src="./demo/basic.tsx" title="基础用法" description="聚焦列出全部候选，输入后过滤候选，点击选项填入"></code>
<code src="./demo/input-number.tsx" title="包裹 InputNumber" description="通过 textToValue 将选项文本转换为数值；非数值选项（如 All）返回字符串即可显示在输入框中，配合 Form 使用时 AutoComplete 自身实现 value/onChange，可直接作为 Form.Field 子节点"></code>

## API

### AutoCompleteProps

| 属性 | 类型 | 说明 | 默认值 |
| --- | --- | --- | --- |
| prefixCls | `string` | 自定义类名前缀 | `'yee-auto-complete'` |
| className | `string` | 自定义类名 | - |
| style | `React.CSSProperties` | 自定义行内样式 | - |
| disabled | `boolean` | 是否禁用，透传给被包裹的输入控件 | `false` |
| placeholder | `string` | 被包裹控件的 placeholder，子控件自己声明时以子控件为准 | - |
| options | `Array<AutoCompleteOption>` | 候选数据 | - |
| children | `React.ReactElement` | 包裹的输入控件（Input / InputNumber / Input.TextArea）：其 `value`/`onChange` 会被接管，`id`/`name`/`disabled`/`data-testid` 会透传给它；不传默认渲染 `Input` | `<Input />` |
| value | `unknown` | 受控值，透传给被包裹控件 | - |
| defaultValue | `unknown` | 默认值，透传给被包裹控件 | - |
| onChange | `(value: unknown) => void` | 值变化回调（输入或选中选项时触发） | - |
| onSelect | `(value: string, option: AutoCompleteOption) => void` | 选中选项回调，参数为选项原始文本值和原始 option 对象 | - |
| onSearch | `(text: string) => void` | 输入文本变化回调（输入或选中选项时触发） | - |
| filterOption | `boolean \| (inputValue, option) => boolean` | 是否按输入过滤候选；为函数时返回 true 保留该选项 | `true` |
| textToValue | `(text: string) => unknown` | 将选中选项文本转换为提交给 `onChange` 的值，数字控件传 `Number` | - |
| optionRender | `(option: AutoCompleteOption) => React.ReactNode` | 自定义选项内容，渲染在选项行内（保留 hover / 高亮 / 禁用态） | - |
| notFoundContent | `React.ReactNode` | 没有匹配候选时下拉展示的内容；不传则收起下拉 | - |

### AutoCompleteOption

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| label | `React.ReactNode` | 显示文本 |
| value | `string` | 选项值 |
| disabled | `boolean` | 是否禁用 |

### Ref

`ref` 指向被包裹控件的输入框元素（`HTMLInputElement` 或 `HTMLTextAreaElement`），默认的 `Input` 同样如此。

## 交互说明

- 聚焦输入框时列出全部候选，输入后按输入内容过滤；没有匹配候选且未传 `notFoundContent` 时不展示下拉。
- `↓` / `↑` 在可用候选间循环移动（跳过禁用项），`Enter` 选中当前停住的候选。没有用方向键停在候选上时，`Enter` 原样放行（表单提交、InputNumber 回车提交）。
- `Esc` 关闭下拉，不会连带关闭外层 Dialog/Drawer；下拉未展示时不拦截任何按键。
- 拼音等输入法组合期间（选词）不拦截任何按键，方向键/Enter 均交由输入法处理。
- 选中一项或按 `Esc` 后焦点仍在输入框里，再点一下输入框会重新展开并列出全部候选。
- 过滤文本直接取自原生 input 事件，包裹 InputNumber 时不受其数值解析层影响。
- 点击禁用的候选不会选中，也不会关闭下拉。

## 与 Form 配合

AutoComplete 自身实现了 `value`/`onChange`，可直接作为 `Form.Field` 的子节点。`Form.Field` 注入的 `id`（label 关联）、`disabled`、失焦校验用的 `onBlur` 都作用在输入框上：

```tsx | pure
<Form.Field label="费率" name="rate">
  <AutoComplete
    options={rates}
    textToValue={Number}
  >
    <InputNumber />
  </AutoComplete>
</Form.Field>
```
