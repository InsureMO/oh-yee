import type { DataAttributeProps } from '../utils/types';

export interface AutoCompleteOption {
  /**
   * @description Display content
   */
  label?: React.ReactNode;

  /**
   * @description Value committed when the option is picked
   */
  value: string;

  /**
   * @description Whether the option is disabled
   * @default false
   */
  disabled?: boolean;
}

export interface AutoCompleteProps
  extends
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      'children' | 'onChange' | 'defaultValue' | 'onSelect'
    >,
    DataAttributeProps {
  /**
   * @description Custom class name prefix
   * @default 'yee-auto-complete'
   */
  prefixCls?: string;

  /**
   * @description Placeholder of the wrapped control. Ignored when the child
   * control defines its own
   */
  placeholder?: string;

  /**
   * @description Whether the wrapped control is disabled
   * @default false
   */
  disabled?: boolean;

  /**
   * @description Name of the wrapped control's input element
   */
  name?: string;

  /**
   * @description Custom class name
   */
  className?: string;

  /**
   * @description Custom inline style
   */
  style?: React.CSSProperties;

  /**
   * @description Completion options
   */
  options?: Array<AutoCompleteOption>;

  /**
   * @description Wrapped input control (Input / InputNumber / Input.TextArea).
   * Its `value` / `onChange` are taken over by AutoComplete, and `id` /
   * `name` / `disabled` / `data-testid` are passed down to it. The component
   * ref points to the control's input element.
   * Defaults to `Input`
   */
  children?: React.ReactElement;

  /**
   * @description Controlled value, passed through to the wrapped control
   */
  value?: unknown;

  /**
   * @description Initial value, passed through to the wrapped control
   */
  defaultValue?: unknown;

  /**
   * @description Called when the value changes (typing or picking an option)
   */
  onChange?: (value: unknown) => void;

  /**
   * @description Called when an option is picked, with the option's raw text
   * value and the original option object
   */
  onSelect?: (value: string, option: AutoCompleteOption) => void;

  /**
   * @description Called when the input text changes (typing or picking an
   * option)
   */
  onSearch?: (text: string) => void;

  /**
   * @description Filter options by input text. All options are listed on
   * focus; filtering starts once the user types. If a function, receives
   * `inputValue` and `option`, return true to keep the option
   * @default true
   */
  filterOption?:
    | boolean
    | ((inputValue: string, option: AutoCompleteOption) => boolean);

  /**
   * @description Convert the picked option text into the value committed to
   * `onChange`, e.g. `Number` for numeric controls
   */
  textToValue?: (text: string) => unknown;

  /**
   * @description Custom content rendered inside the option row (the row keeps
   * its hover, active and disabled behaviour)
   */
  optionRender?: (option: AutoCompleteOption) => React.ReactNode;

  /**
   * @description Content shown in the dropdown when no option matches. When
   * not provided, the dropdown is hidden instead
   */
  notFoundContent?: React.ReactNode;
}
