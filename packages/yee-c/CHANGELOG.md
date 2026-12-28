# @rainbow-oh/yee-c

## 0.18.0

### Minor Changes

- feat(Select): add `autoSelectSingle` prop — when enabled and options contain exactly one selectable item (single mode only), it is selected automatically whenever the value is empty, firing `onChange`. Covers async options resolving to a single item and re-applies after clearing. Opt-in; default behavior unchanged.

### Patch Changes

- feat(Select): add autoSelectSingle functionality and corresponding tests

## 0.17.1

### Patch Changes

- feat: add development guidelines and improve component styles and functionality

## 0.17.0

### Minor Changes

- feat: add Empty and Result components with demos and tests

## 0.16.5

### Patch Changes

- feat(JsonViewer): enhance JSON viewer with line numbers and collapsible nodes

## 0.16.4

### Patch Changes

- feat(Select): add support for grouped options in Select component

## 0.16.3

### Patch Changes

- style: update color and size variables for consistency and improved design

## 0.16.2

### Patch Changes

- Form 校验规则未显式声明 `validateTrigger` 时，视同默认 `['onChange', 'onSubmit']`（与内置 required 规则一致），不再响应 `onBlur`。修复 Select 打开下拉时因瞬时焦点直接弹出 required 校验红字的问题；显式声明含 `'onBlur'` 的规则不受影响，submit 全量校验不变。

## 0.16.1

### Patch Changes

- fix(yee-c): accessibility association and input fixes
  - Field: associate the label with its control via `htmlFor`, set `aria-invalid`
    when validation fails and `aria-describedby` pointing at the validation
    message; explicit child `id`/`aria-*` props still take precedence.
  - Rate: remove a stale native `keydown` listener that made Enter fire the star
    click twice (duplicate `onChange`); keyboard activation now comes solely from
    the React handlers.
  - Table header filter: pressing Enter while an IME composition is in progress
    no longer triggers the search.

## 0.16.0

### Minor Changes

- feat(yee-c): add AutoComplete component

  Wraps any input control (Input / InputNumber / Input.TextArea) with a suggestion dropdown: listing every option on focus and filtering while typing, arrow-key navigation, combobox a11y attributes, `optionRender`, `notFoundContent`, and Form.Field integration (label association, `disabled`, blur validation).

  InputNumber: to support AutoComplete picks of non-numeric options (e.g. the sentinel `'All'`), non-numeric string values are displayed as-is and kept on blur while unedited; an external `value` change is applied while focused; unparseable typed text commits `null` instead of `0`.

- feat: add AutoComplete component with basic and InputNumber demos

## 0.15.12

### Patch Changes

- feat(drawer): add support for mask visibility in Drawer component

## 0.15.11

### Patch Changes

- feat(range-picker): enhance date selection logic and add normalization for panel views

## 0.15.10

### Patch Changes

- feat(styles): add border-radius to PickerPanel, Select, and update Trigger positioning comments

## 0.15.9

### Patch Changes

- Breadcrumb: item link span now carries the native `title` attribute for string titles, so truncated full text shows in the browser tooltip on hover

## 0.15.8

### Patch Changes

- Form: add `scrollToFirstError` prop and `form.scrollToField` instance API — a failed submit scrolls the first error field into view with smooth scrolling, aligned with antd semantics

## 0.15.7

### Patch Changes

- 8743aff: fix(Tooltip): 空 title（undefined / null / 空串及纯空白串）不再弹出空气泡，直接透传 children，对齐 antd 行为；数字 0、非空字符串、ReactNode、函数等合法 title 不受影响。

## 0.15.6

### Patch Changes

- 68c535d: chore: Optimize the pop-up component animation

## 0.15.5

### Patch Changes

- bcd810d: feat(Anchor): add `indicator` prop (`'static' | 'slide'`); `slide` renders a shared active indicator that slides between items (vertical direction only)
- bcd810d: feat(Anchor): add `indicator` prop for sliding active indicator; implement slide functionality and update documentation

## 0.15.4

### Patch Changes

- d6822be: feat(DatePicker): enhance time selection features and add disabled time functionality

## 0.15.3

### Patch Changes

- 7f4c323: feat: enhance useEsc hook to manage layered closing behavior and add tests for Esc key functionality.

## 0.15.2

### Patch Changes

- 33584d5: feat: update render function in ColumnProps and filter components to accept context for closing filter popover.

## 0.15.1

### Patch Changes

- 155a5a0: feat: enhance formatValue function to handle empty string as a valid input.

## 0.15.0

### Minor Changes

- 115f9d4: feat: implement keyboard navigation for TableSelect component and enhance related styles.

## 0.14.7

### Patch Changes

- 459e305: feat: enhance validation handling in Field and Group components to support dynamic required state changes.

## 0.14.6

### Patch Changes

- f985393: feat: add subscription to List component for improved re-rendering on value changes.

## 0.14.5

### Patch Changes

- 9187c09: feat: re-bind callbacks on FormStore initialization to ensure correct closure references.

## 0.14.4

### Patch Changes

- 00f186e: feat: add animation support to Splitter and update documentation.

## 0.14.3

### Patch Changes

- 8afeb36: fix: improve child handling in Splitter component

## 0.14.2

### Patch Changes

- c23a8be: feat: add styles for selected label state in Tree node component

## 0.14.1

### Patch Changes

- 156ac2b: feat: add inline collapse behavior to MenuWrapper and enhance Table filter list styles.

## 0.14.0

### Minor Changes

- 4e31615: feat: enhance Field component with pure layout mode and improve documentation.

## 0.13.0

### Minor Changes

- be49e2d: feat: implement controlled filtering with server-side support

## 0.12.2

### Patch Changes

- 0635449: feat: update input focus styles and color variables

## 0.12.1

### Patch Changes

- c86a683: style(components): fix Pagination disabled state and improve Selector sizing

## 0.12.0

### Minor Changes

- f45f923: feat(tokens): standardize naming convention and add validation tooling

## 0.11.0

### Minor Changes

- 1f40651: feat(components): add table column resizing and improve accessibility

## 0.10.0

### Minor Changes

- 04d6aa1: feat(components): enhance Tabs and Upload with alignment options and improve Input styling

## 0.9.2

### Patch Changes

- f63969f: feat(components): enhance component props and fix type definitions

## 0.9.1

### Patch Changes

- 9127753: feat: enhance form functionality and improve validation handling

## 0.9.0

### Minor Changes

- 6407ea2: feat(Form): add field status management and enhanced validation display

## 0.8.20

### Patch Changes

- 5e4da15: style: format code and enhance component accessibility

## 0.8.19

### Patch Changes

- 93d8bae: feat(Form): enhance validation and error styling for form fields

## 0.8.18

### Patch Changes

- afaedd5: feat(Select): add loading state support across select components

## 0.8.17

### Patch Changes

- 05627f9: feat(Tree): add labelRender prop and extra field support

## 0.8.16

### Patch Changes

- 3d9314a: fix(Table): improve fixed column styling and add column width measurement

## 0.8.15

### Patch Changes

- df550a5: feat(Spin): add bounce, pulse, and wheel variants; update styles and documentation

## 0.8.14

### Patch Changes

- d5dd449: fix(Spin, Pagination): refactor indicator styling and update documentation

## 0.8.13

### Patch Changes

- 485925b: fix(Table): refactor hooks and improve filter logic with custom filter support# An empty message aborts the editor.

## 0.8.12

### Patch Changes

- 71d66b3: fix(Table): refactor useFilter hook with improved type safety and filter logic

## 0.8.11

### Patch Changes

- 37da88a: fix(Table): refactor filter popup styling and simplify className prop

## 0.8.10

### Patch Changes

- 8965a19: fix(Popconfirm): improve focus management and refactor trigger rendering

## 0.8.9

### Patch Changes

- 17c8f70: fix(Popover, Table, Trigger): refactor component structure and improve focus management

## 0.8.8

### Patch Changes

- b50e156: fix(Table): handle undefined values in filter comparisons

## 0.8.7

### Patch Changes

- 0bb9037: feat(a11y): enhance accessibility and improve input styling

## 0.8.6

### Patch Changes

- 50c20c1: feat(a11y): enhance accessibility across components and improve anchor navigation

## 0.8.5

### Patch Changes

- 82a2aa5: fix(Select): prevent empty string from being treated as valid value

## 0.8.4

### Patch Changes

- da25c7c: fix(Form, Select): prevent validation errors and make options optional

## 0.8.3

### Patch Changes

- 7e08313: feat(message, notice): enhance localization and improve component styling

## 0.8.2

### Patch Changes

- 2365ab5: fix(useColumns): columns memo

## 0.8.1

### Patch Changes

- 236b095: fix(Dialog): first focus

## 0.8.0

### Minor Changes

- 22f3b2c: feat(Form, Table): enhance field validation and improve table column styling

## 0.7.0

### Minor Changes

- b18091f: feat(List, Select, Drawer, Tree, locale): enhance keyboard navigation, virtual scrolling, and styling

## 0.6.4

### Patch Changes

- 0ecc998: fix(style,utils): correct selector syntax and add circular reference detection

## 0.6.3

### Patch Changes

- d4752da: feat(Select, Selector): add support for orphan values with custom styling options

## 0.6.2

### Patch Changes

- 46ecb79: feat(Form, Tabs, Grid): enhance layout options and styling for better responsiveness and usability

## 0.6.1

### Patch Changes

- cbef1f9: feat(Anchor, Dialog, Input, TextArea): enhance components with improved styling and semantic structure

## 0.6.0

### Minor Changes

- 14838d0: feat(Table): enhance table components with custom rendering and grouping support

## 0.5.1

### Patch Changes

- d6bb05d: feat: update Descriptions and Select components with size support and improve styling

## 0.5.0

### Minor Changes

- 745d0ca: feat(Form): add async validation support and update API documentation

## 0.4.5

### Patch Changes

- 55564e4: refactor(yee-c): replace any types with proper interfaces

## 0.4.4

### Patch Changes

- b47f0b0: feat: enhance Cascader component with flattened options and improved type safety

## 0.4.3

### Patch Changes

- cfc183e: feat: enhance form store to notify watchers on value change and update useWatch subscription logic

## 0.4.2

### Patch Changes

- 8e767a1: feat: refactor form hooks and add localization support

## 0.4.1

### Patch Changes

- ab1821c: simplify Anchor component scroll handling

## 0.4.0

### Minor Changes

- 02374ef: add variant support for Tag and Segmented components, update styles and documentation

## 0.3.0

### Minor Changes

- b25925c: feat: add Segmented component and Tour feature with demos

## 0.2.0

### Minor Changes

- eb7e647: ### ✨ New features
  - **Form.Field**: add `tooltip` (a help icon next to the label; pass a node or a `FieldConfigurableTooltip` object to customize the icon) and `layout` (`'vertical' | 'horizontal'`) props.
  - **Space**: add `justify` prop.
  - **Checkbox.Group**: add `layout` (`'horizontal' | 'vertical'`) prop.
  - **Anchor**: expose `classNames` / `styles` on the anchor context.
  - **Tabs**: extend semantic DOM slots with `track`, `list`, and `activeBar`.

  ### ⚠️ Breaking changes
  - **Splitter**: removed the `itemPadding` prop. The `onResize` callback signature changed from `(sizes: number[]) => void` to `(sizes: PanelRect[]) => void`. Update any consumers of `Splitter` accordingly.
  - **Form**: `Rule.message` is now optional.
