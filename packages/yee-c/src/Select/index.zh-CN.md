---
category: Components
title: Select
subtitle: 选择器
group:
  title: 数据录入
  order: 3
toc: 'content'
---

# Select 选择器

从一组选项中选择一个或多个选项的组件。

## 代码演示

<code src="./demo/basic.tsx" title="基础用法" description="Select的基础用法"></code>
<code src="./demo/size.tsx" title="尺寸" description="不同尺寸的Select"></code>
<code src="./demo/disabled.tsx" title="禁用" description="禁用的Select"></code>
<code src="./demo/loading.tsx" title="加载中" description="加载中的 Select，可与 disabled 组合使用"></code>
<code src="./demo/allowClear.tsx" title="可清除" description="可清除已选值"></code>
<code src="./demo/auto-select.tsx" title="唯一选项自动选中" description="开启 autoSelectSingle 后，options 只有一个可选项时自动选中"></code>
<code src="./demo/multiple.tsx" title="多选" description="多选模式"></code>
<code src="./demo/search.tsx" title="可搜索" description="可搜索的Select"></code>
<code src="./demo/group.tsx" title="分组选项" description="选项支持分组展示：含 options 数组的 option 渲染为分组标题，其子选项为可选值"></code>
<code src="./demo/tags.tsx" title="标签模式" description="标签模式的Select"></code>
<code src="./demo/orphan.tsx" title="孤儿值" description="value 不在 options 中时的显示与自定义样式"></code>
<code src="./demo/virtual.tsx" title="虚拟滚动" description="大数据量（几千条）下的虚拟滚动"></code>
<code src="./demo/columns.tsx" title="多列布局" description="下拉面板支持多列网格显示，适合选项较多时节省纵向空间"></code>

## API

### SelectProps

| 属性名 | 类型 | 描述 | 默认值 |
| --- | --- | --- | --- |
| prefixCls | `string` | 自定义类名前缀 | - |
| className | `string` | 根元素类名 | - |
| style | `React.CSSProperties` | 根元素行内样式 | - |
| allowClear | `boolean` | 是否显示清除按钮 | - |
| autoSelectSingle | `boolean` | 选项只有一个（可选中）时自动选中，仅单选模式。值为空时生效：异步加载到唯一选项、或清空后都会重新自动选中；唯一选项为 disabled 时不选 | `false` |
| defaultOpen | `boolean` | 是否默认展开下拉菜单 | - |
| defaultValue | `string \| number \| Array<string \| number>` | 默认值 | - |
| value | `string \| number \| Array<string \| number>` | 受控值 | - |
| disabled | `boolean` | 是否禁用 | - |
| loading | `boolean` | 是否处于加载状态，加载时选择框后缀显示加载图标 | `false` |
| placeholder | `string` | 选择框默认文本 | - |
| placement | `'top' \| 'bottom' \| 'topLeft' \| 'topRight' \| 'bottomLeft' \| 'bottomRight'` | 下拉框弹出位置 | - |
| searchable | `boolean` | 是否可搜索 | - |
| options | `Array<Option>` | 下拉框选项。option 含 `options` 数组时渲染为分组标题（不可选），子选项为可选值；分组仅支持一层 | - |
| mode | `'multiple' \| 'tags'` | 选择模式 | - |
| codeTableName | `string` | 代码表 | - |
| optionFilterProp | `string` | 搜索时对比的属性 | `label` |
| optionLabelProp | `string \| (() => string)` | 回填到选择框里的属性 | - |
| orphanClassName | `string` | value 不在 options 中（孤儿值）时，给显示值追加的类名。孤儿值默认直接显示 value 本身 | - |
| orphanStyle | `React.CSSProperties` | value 不在 options 中（孤儿值）时，给显示值追加的行内样式 | - |
| onChange | `(value: string \| number \| Array<string \| number>, options?: Option \| undefined \| Option[]) => void` | 值改变时的回调函数 | - |
| onFilter | `(value: string, options: Array<Option>) => Array<Option>` | 搜索时的回调函数。有分组时接收的是拍平后的子选项列表，返回原 option 对象引用即可自动恢复分组结构 | - |
| virtual | `boolean` | 是否开启虚拟滚动。开启后仅渲染可视区内的选项，DOM 节点数与数据总量无关，适合成百上千条数据 | `false` |
| itemHeight | `number` | 每个选项的固定高度（px），开启 `virtual` 时必须为定值 | `32` |
| listHeight | `number` | 下拉框最大高度（px） | `200` |
| columns | `number` | 下拉面板列数，大于 1 时启用网格布局 | `1` |
| popupWidth | `number` | 下拉面板固定宽度（px），设置后弹出层不再跟随触发元素宽度。配合多列布局使用 | - |
| looseMatch | `boolean` | 是否启用宽松值匹配。开启后 value 与 options 的 value 通过 `String()` 转换后比较，解决 number/string 类型不一致的问题。注意：开启后 `onChange` 回调中的 value 类型为 option 定义的类型，而非传入的原始类型 | `false` |
| data-* | `string` | - | 支持所有 data-* 属性，透传到组件根 DOM 元素 |

### Option

| 属性名 | 类型 | 描述 | 默认值 |
| --- | --- | --- | --- |
| disabled | `boolean` | 是否禁用 | - |
| title | `string` | 原生title | - |
| label | `string` | 显示的标题 | - |
| value | `string \| number` | 值 | - |
| options | `Array<Option>` | 子选项。设置后本项渲染为分组标题（不可选中、不参与搜索与键盘导航） | - |
| [prop: string] | `any` | 其他属性 | - |