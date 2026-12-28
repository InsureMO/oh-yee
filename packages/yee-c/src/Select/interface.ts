import type { SelectorProps } from '../Selector';
import type { TriggerProps } from '../Trigger';
import type { DataAttributeProps } from '../utils/types';
export interface Option {
  /**
   * Whether disabled
   */
  disabled?: boolean;
  /**
   * Native title attribute
   */
  title?: string;
  /**
   * Display label
   */
  label: string;
  /**
   * Value
   */
  value: string | number;
  /**
   * Other properties
   */
  [prop: string]: any;
}

/**
 * Group header: renders as a non-selectable title row above its child
 * options. Has no own value and is excluded from search and keyboard
 * navigation.
 */
export interface OptionGroup {
  /**
   * Group title
   */
  label: string;
  /**
   * Selectable child options. Only one level of grouping is supported.
   */
  options: Array<Option>;
  /**
   * Other properties
   */
  [prop: string]: any;
}

/** A dropdown list item: a selectable option or a group header. */
export type OptionOrGroup = Option | OptionGroup;

export interface SelectProps
  extends
    DataAttributeProps,
    Pick<SelectorProps, 'size'>,
    Omit<TriggerProps, 'popup' | 'children'> {
  /**
   * Custom class name prefix
   * */
  prefixCls?: string;
  /**
   * Root element class name
   */
  className?: string;
  /**
   * Root element inline style
   */
  style?: React.CSSProperties;
  /**
   * Whether to show the clear button
   * @default true
   */
  allowClear?: boolean;
  /**
   * Whether to auto select when options contain exactly one selectable item
   * (single mode only). Applies whenever the value is empty, so it also
   * fires after async options resolve to a single item and re-fires after
   * the value is cleared. A disabled only-option is never auto selected
   * @default false
   */
  autoSelectSingle?: boolean;
  /**
   * Whether the dropdown is open by default
   */
  defaultOpen?: boolean;
  /**
   * Default value
   */
  defaultValue?: string | number | Array<string | number>;
  /**
   * Controlled value
   */
  value?: string | number | Array<string | number>;
  /**
   * Whether disabled
   */
  disabled?: boolean;
  /**
   * Whether data is loading
   * @default false
   */
  loading?: boolean;
  /**
   * Placeholder text for the select box
   */
  placeholder?: string;
  /**
   * Dropdown popup placement
   */
  placement?:
    | 'top'
    | 'bottom'
    | 'topLeft'
    | 'topRight'
    | 'bottomLeft'
    | 'bottomRight';
  /**
   * Whether searchable
   * @default true
   */
  searchable?: boolean;
  /**
   * Dropdown options. An item with an `options` array (OptionGroup) renders
   * as a non-selectable group header.
   */
  options?: Array<OptionOrGroup>;
  /**
   * Selection mode
   */
  mode?: 'multiple' | 'tags';
  /**
   * Property to compare when searching
   * @default label
   */
  optionFilterProp?: string;
  /**
   * Property to backfill into the select box
   */
  optionLabelProp?: 'string' | (() => string);
  /**
   * Extra class name applied to the displayed value when it is not found
   * in `options` (an "orphan" value). An orphan value is shown as the raw
   * value itself; this lets you style it differently (e.g. to flag stale data).
   */
  orphanClassName?: string;
  /**
   * Extra inline style applied to the displayed value when it is not found
   * in `options` (an "orphan" value).
   */
  orphanStyle?: React.CSSProperties;
  /**
   * Callback when value changes
   */
  onChange?: (
    value: string | number | Array<string | number>,
    options?: Option | undefined | Option[],
  ) => void;
  /**
   * Callback when searching
   */
  onFilter?: (value: string, options: Array<Option>) => Array<Option>;
  /**
   * Enable virtual scrolling for the dropdown.
   *
   * When enabled, only the options inside the visible window are rendered
   * (the DOM node count stays constant regardless of how many options there
   * are). Recommended for large option sets (hundreds or thousands).
   * @default false
   */
  virtual?: boolean;
  /**
   * Height of each option in pixels. Required to be a fixed value when
   * `virtual` is enabled (the list assumes every option has exactly this height).
   * @default 32
   */
  itemHeight?: number;
  /**
   * Max height of the dropdown popup in pixels.
   * @default 200
   */
  listHeight?: number;
  /**
   * Number of columns in the dropdown panel.
   * When greater than 1, options are displayed in a grid layout.
   * @default 1
   */
  columns?: number;
  /**
   * Fixed width of the dropdown popup in pixels.
   * When set, the popup will not stretch to match the trigger width.
   * Useful with multi-column layout to provide enough horizontal space.
   */
  popupWidth?: number;
  /**
   * Enable loose value matching. When enabled, value comparison uses
   * `String(a) === String(b)` instead of strict equality (`===`).
   * Resolves type mismatch when options use string values but the
   * controlled value is a number (or vice versa).
   * @default false
   */
  looseMatch?: boolean;
}
export interface OptionProps {
  /**
   * Display label
   */
  label: string;
  /**
   * Value
   */
  value: string | number;
  /**
   * Whether disabled
   */
  disabled?: boolean;
  /**
   * Native title attribute
   */
  title?: string;
  /**
   * Test id forwarded to the option element
   */
  dataTestId?: string;
  /**
   * Inline style forwarded to the option element.
   * Used by virtual scrolling to position each option absolutely.
   */
  style?: React.CSSProperties;
}

/**
 * Context value shared between Options and each Option.
 */
export interface OptionsContextValue {
  prefixCls: string;
  selectedKeys: Array<string | number>;
  focusedKey: string | number;
  multiple: boolean;
  looseMatch: boolean;
  onSelect: (
    key: string | number,
    e?: React.MouseEvent | React.KeyboardEvent,
  ) => void;
}

/**
 * Props for the internal Options (popup list) component.
 */
export interface OptionsProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'onSelect'
> {
  /**
   * Custom class name prefix
   */
  prefixCls: string;
  /**
   * Dropdown options. May contain group headers (OptionGroup items).
   */
  options: Array<OptionOrGroup>;
  /**
   * Popup container class name
   */
  popupClassName?: string;
  /**
   * Popup container inline style
   */
  popupStyle?: React.CSSProperties;
  /**
   * Selected option values
   */
  selectedKeys: Array<string | number>;
  /**
   * Currently focused option value
   */
  focusedKey: string | number;
  /**
   * Test id prefix used to generate each option's test id.
   * Accepts any `data-*` attribute value (see DataAttributeProps).
   */
  dataTestId?: string | number | boolean;
  /**
   * Whether multiple selection mode is active
   */
  multiple: boolean;
  /**
   * Whether virtual scrolling is enabled
   */
  virtual?: boolean;
  /**
   * Fixed option height in pixels (only meaningful when `virtual` is enabled)
   */
  itemHeight?: number;
  /**
   * Max popup height in pixels (only meaningful when `virtual` is enabled)
   */
  listHeight?: number;
  /**
   * Ref that receives the virtual list API (currently `scrollToIndex`),
   * so the parent can wire keyboard navigation to the virtual viewport.
   */
  virtualApiRef?: React.MutableRefObject<{
    scrollToIndex: (index: number) => void;
  } | null>;
  /**
   * Number of columns in the dropdown grid layout.
   * @default 1
   */
  columns?: number;
  /**
   * Whether loose value matching is enabled
   */
  looseMatch?: boolean;
  /**
   * Callback when an option is selected
   */
  onSelect: (
    key: string | number,
    e?: React.MouseEvent | React.KeyboardEvent,
  ) => void;
}
