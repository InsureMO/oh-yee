---
category: Components
title: AutoComplete
subtitle: Auto Complete
group:
  title: Data Entry
  order: 3
toc: 'content'
---

# AutoComplete

Shows a suggestion dropdown while typing; clicking an option fills the value into the input. It can wrap any input control (Input, InputNumber, Input.TextArea). The dropdown is driven by native DOM event bubbling.

## When To Use

- You need an input box with suggestions where users can type freely.
- A numeric input (InputNumber) needs quick picking from common values.
- Difference from Select: AutoComplete aids __input__, Select picks among __given choices__.

## Examples

<code src="./demo/basic.tsx" title="Basic" description="Focus lists every option, typing filters them, clicking fills the value"></code>
<code src="./demo/input-number.tsx" title="Wrap InputNumber" description="Converts option text via textToValue; return a string for non-numeric options (e.g. All) to show it in the input. AutoComplete implements value/onChange itself, so it works directly as a Form.Field child"></code>

## API

### AutoCompleteProps

| Property | Type | Description | Default |
| --- | --- | --- | --- |
| prefixCls | `string` | Custom class name prefix | `'yee-auto-complete'` |
| className | `string` | Custom class name | - |
| style | `React.CSSProperties` | Custom inline style | - |
| disabled | `boolean` | Whether to disable, passed down to the wrapped control | `false` |
| placeholder | `string` | Placeholder of the wrapped control. Ignored when the child control defines its own | - |
| options | `Array<AutoCompleteOption>` | Completion options | - |
| children | `React.ReactElement` | Wrapped input control (Input / InputNumber / Input.TextArea). Its `value`/`onChange` are taken over, and `id`/`name`/`disabled`/`data-testid` are passed down to it. Defaults to `Input` | `<Input />` |
| value | `unknown` | Controlled value, passed through to the wrapped control | - |
| defaultValue | `unknown` | Initial value, passed through to the wrapped control | - |
| onChange | `(value: unknown) => void` | Called when the value changes (typing or picking an option) | - |
| onSelect | `(value: string, option: AutoCompleteOption) => void` | Called when an option is picked, with its raw text value and the original option object | - |
| onSearch | `(text: string) => void` | Called when the input text changes (typing or picking an option) | - |
| filterOption | `boolean \| (inputValue, option) => boolean` | Filter options by input text; a function returns true to keep the option | `true` |
| textToValue | `(text: string) => unknown` | Converts picked option text into the value committed to `onChange`, e.g. `Number` for numeric controls | - |
| optionRender | `(option: AutoCompleteOption) => React.ReactNode` | Custom option content, rendered inside the option row (hover / active / disabled states are kept) | - |
| notFoundContent | `React.ReactNode` | Content shown in the dropdown when no option matches. Without it the dropdown is hidden instead | - |

### AutoCompleteOption

| Property | Type | Description |
| --- | --- | --- |
| label | `React.ReactNode` | Display content |
| value | `string` | Option value |
| disabled | `boolean` | Whether disabled |

### Ref

`ref` points to the wrapped control's input element (`HTMLInputElement` or `HTMLTextAreaElement`), including for the default `Input`.

## Interaction Notes

- Focusing the input lists every option; typing filters them. When nothing matches and `notFoundContent` is not provided, the dropdown is hidden.
- `↓` / `↑` cycle through the enabled options; `Enter` picks the option the cursor rests on. Without an option picked via the arrow keys, `Enter` passes through untouched (form submit, InputNumber commit).
- `Esc` closes the dropdown without closing an outer Dialog/Drawer. No key is intercepted while the dropdown is not shown.
- During IME composition (e.g. pinyin candidate picking) no keys are intercepted; arrows and Enter are left to the IME.
- After picking an option or pressing `Esc` the focus stays in the input; clicking the input again reopens the dropdown with every option.
- The filter text is taken from the native input event, so wrapping InputNumber is unaffected by its value-parsing layer.
- Clicking a disabled option neither selects it nor closes the dropdown.

## Use with Form

AutoComplete implements `value`/`onChange` itself and can be used directly as a `Form.Field` child. The `id` (label association), `disabled` and blur-validation `onBlur` injected by `Form.Field` all land on the input:

```tsx | pure
<Form.Field label="Rate" name="rate">
  <AutoComplete
    options={rates}
    textToValue={Number}
  >
    <InputNumber />
  </AutoComplete>
</Form.Field>
```
