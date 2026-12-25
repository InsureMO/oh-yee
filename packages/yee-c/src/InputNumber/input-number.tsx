import clsx from 'clsx';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import React, { forwardRef, useContext, useRef, useState } from 'react';
import { GlobalContext } from '../Config-Provider';
import { useLayoutUpdateEffect } from '../hooks/useLayoutEffect';
import useMergedState from '../hooks/useMergedState';
import mergeContextToProps from '../utils/mergeContextToProps';
import type { InputNumberProps } from './interface';

import './style/index.less';

const InputNumber = forwardRef<HTMLInputElement, InputNumberProps>(
  (baseprops, ref) => {
    const { inputnumber } = useContext(GlobalContext);
    const props = mergeContextToProps(baseprops, inputnumber);

    const {
      prefixCls = 'yee-input-number',
      bordered = true,
      value,
      defaultValue,
      min = -Infinity,
      max = Infinity,
      step = 1,
      precision,
      prefix,
      suffix,
      classNames,
      styles,
      size = 'default',
      allowClear = false,
      controls = true,
      formatter,
      parser,
      className,
      disabled,
      readOnly,
      placeholder,
      onChange,
      onPressEnter,
      onStep,
      onBlur,
      onFocus,
      ...rest
    } = props;

    const [mergedValue, setMergedValue] = useMergedState<
      number | string | null
    >(null, {
      value,
      defaultValue,
    });

    const [focused, setFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    /** 字符串值（表单 store 常见）参与算术/比较前转数字；不可解析返回 null */
    function toNumber(val: number | string | null | undefined): number | null {
      if (val === null || val === undefined || val === '') return null;
      const n = Number(val);
      return Number.isNaN(n) ? null : n;
    }

    /** 非数值字符串（只可能由 AutoComplete 等外部写入，无法手动输入，如哨兵值 'All'）：原样保存于 value，不参与数值解析 */
    function isNonNumericString(
      val: number | string | null | undefined,
    ): boolean {
      return typeof val === 'string' && val !== '' && Number.isNaN(Number(val));
    }

    // Format value
    function formatValue(val: number | string | null | undefined): string {
      // '' 与 null/undefined 同为空值：Number('') === 0，若不拦截会被
      // formatter/precision 格式化成 '0'（如全局千分位 formatter 场景）
      if (
        val === null ||
        val === undefined ||
        val === '' ||
        (typeof val === 'number' && Number.isNaN(val))
      )
        return '';

      // 非数值字符串原样显示，跳过 precision/formatter
      if (isNonNumericString(val)) {
        return String(val);
      }

      let formattedVal =
        precision !== undefined ? Number(val).toFixed(precision) : val;

      if (formatter) {
        return formatter(Number(formattedVal));
      }

      return String(formattedVal);
    }

    const [displayValue, setDisplayValue] = useState<string>(() =>
      formatValue(mergedValue),
    );

    // value 一旦变化即为准，聚焦中也同步（AutoComplete 选中回填、
    // form.setFieldsValue 等）。输入的文本在失焦/回车提交前只是本地缓冲
    useLayoutUpdateEffect(() => {
      setDisplayValue(formatValue(mergedValue));
    }, [mergedValue]);

    // Parse input value
    function parseValue(val: string): number | null {
      if (!val || val.trim() === '') return null;

      let parsedVal: number;

      // Apply custom parsing
      if (parser) {
        const temp = parser(val);
        parsedVal = Number(temp);
      } else {
        // Remove non-numeric characters (keep digits, decimal point, minus sign)
        const cleanVal = val.replace(/[^\d.-]/g, '');
        // 全无数字时不可落回 Number('') === 0（如 'abc'）
        if (cleanVal === '') return null;
        parsedVal = Number(cleanVal);
      }

      if (isNaN(parsedVal)) return null;

      return parsedVal;
    }

    // Clamp value to range
    function clampValue(val: number | null): number | null {
      if (val === null) return null;

      let clampedVal = val;

      if (clampedVal < min) clampedVal = min;
      if (clampedVal > max) clampedVal = max;

      // Apply precision
      if (precision !== undefined) {
        clampedVal = Number(clampedVal.toFixed(precision));
      }

      return clampedVal;
    }

    // Update value
    function updateValue(newValue: number | null) {
      const clampedValue = clampValue(newValue);
      setMergedValue(clampedValue);
      setDisplayValue(formatValue(clampedValue));
      onChange?.(clampedValue);
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      // 组合期间也跟随 DOM 文本（渲染值跟随组合文本，受控恢复写成同值
      // 是 no-op，组合不会被打断）；不调用 onChange，组合结束后由
      // blur/Enter 提交
      const inputValue = event.target.value;
      setDisplayValue(inputValue);
    };

    // 各浏览器最后一次 input 事件相对 compositionend 的先后不一致，
    // 组合结束后以 DOM 终值为准同步一次显示文本
    const handleCompositionEnd = () => {
      const el = inputRef.current;
      if (el) {
        setDisplayValue(el.value);
      }
    };

    // 未编辑的非数值字符串（如选中回填的 'All'）失焦/回车时保持原值，
    // 不进数值解析；用户改过文本则照常解析。手动输入仅接受数值，
    // 无法解析的文本提交 null（清空）。'' 不在此列，同样要提交：Form 默认
    // 只在 onChange 时校验，空框失焦时的必填提示靠的就是这次 onChange(null)
    const keepStringOnCommit = () =>
      isNonNumericString(mergedValue) && displayValue === String(mergedValue);

    const commitDisplay = () => {
      if (!keepStringOnCommit()) {
        updateValue(parseValue(displayValue));
      }
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      setFocused(false);
      commitDisplay();
      onBlur?.(event);
    };

    const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
      setFocused(true);
      onFocus?.(event);
    };

    const handleStep = (type: 'up' | 'down') => {
      if (disabled || readOnly) return;
      // 非数值字符串（如 'All'）没有基准值，步进无效果；空值从 0 起步
      if (isNonNumericString(mergedValue)) return;

      const offset = type === 'up' ? step : -step;
      const currentValue = toNumber(mergedValue) ?? 0;
      const newValue = currentValue + offset;

      updateValue(newValue);
      onStep?.(newValue, { offset, type });
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      // IME 组合期间（拼音选词）：Enter 是确认候选、方向键是选词导航，
      // 不做提交/步进
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      if (event.key === 'Enter') {
        commitDisplay();
        onPressEnter?.(event);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        handleStep('up');
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        handleStep('down');
      }
    };

    const onClear = (event: React.MouseEvent<HTMLSpanElement>) => {
      event.stopPropagation();
      updateValue(null);
      inputRef.current?.focus();
    };

    const cls = clsx(
      prefixCls,
      [`${prefixCls}-${size}`],
      {
        [`${prefixCls}-borderless`]: bordered === false,
        [`${prefixCls}-with-clear`]: allowClear && mergedValue !== null,
        [`${prefixCls}-disabled`]: disabled,
        [`${prefixCls}-focused`]: focused,
        [`${prefixCls}-with-controls`]: controls,
      },
      className,
    );

    const renderInput = () => {
      return (
        <input
          {...rest}
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref) {
              ref.current = node;
            }
          }}
          type="text"
          className={clsx(`${prefixCls}-inner`, classNames?.input)}
          style={styles?.input}
          value={displayValue}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={placeholder}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          onCompositionEnd={handleCompositionEnd}
        />
      );
    };

    return (
      <span className={cls} style={props.style}>
        {prefix && (
          <span
            className={clsx(`${prefixCls}-prefix`, classNames?.prefix)}
            style={styles?.prefix}
          >
            {prefix}
          </span>
        )}

        {renderInput()}

        {(suffix || allowClear || controls) && (
          <span
            className={clsx(`${prefixCls}-suffix`, classNames?.suffix)}
            style={styles?.suffix}
          >
            {allowClear && mergedValue !== null && (
              <span
                className={clsx(`${prefixCls}-clear`, classNames?.clear)}
                style={styles?.clear}
                onClick={onClear}
              >
                <X size={12} strokeWidth={1} />
              </span>
            )}
            {suffix}
            {controls && (
              <span
                className={clsx(
                  `${prefixCls}-handler-wrap`,
                  classNames?.handler,
                )}
                style={styles?.handler}
              >
                <span
                  className={clsx(
                    `${prefixCls}-handler`,
                    `${prefixCls}-handler-up`,
                    {
                      [`${prefixCls}-handler-disabled`]:
                        disabled ||
                        (() => {
                          const n = toNumber(mergedValue);
                          return n !== null && n >= max;
                        })(),
                    },
                  )}
                  onClick={() => handleStep('up')}
                >
                  <ChevronUp
                    size={size === 'small' ? 12 : 14}
                    strokeWidth={2.5}
                  />
                </span>
                <span
                  className={clsx(
                    `${prefixCls}-handler`,
                    `${prefixCls}-handler-down`,
                    {
                      [`${prefixCls}-handler-disabled`]:
                        disabled ||
                        (() => {
                          const n = toNumber(mergedValue);
                          return n !== null && n <= min;
                        })(),
                    },
                  )}
                  onClick={() => handleStep('down')}
                >
                  <ChevronDown
                    size={size === 'small' ? 12 : 14}
                    strokeWidth={2.5}
                  />
                </span>
              </span>
            )}
          </span>
        )}
      </span>
    );
  },
);

InputNumber.displayName = 'InputNumber';

export default InputNumber;
