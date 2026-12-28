import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GlobalContext } from '../Config-Provider';
import Selector from '../Selector';
import Trigger from '../Trigger';
import useMergedState from '../hooks/useMergedState';
import mergeContextToProps from '../utils/mergeContextToProps';
import useSelectKeyboard from './hooks/useSelectKeyboard';
import { Option, OptionOrGroup, SelectProps } from './interface';
import Options from './options';
import Omit from '../utils/omit';
import {
  flattenOptions,
  isGroupOption,
  regroupOptions,
} from './utils';
import './style/index.less';

// ---------------------------------------------------------------------------
// Value comparison utilities (module-level for stable references)
// ---------------------------------------------------------------------------

/** Compare two values: loose mode uses String() conversion, strict uses ===. */
function matchValue(
  a: string | number,
  b: string | number,
  loose: boolean,
): boolean {
  if (loose) return String(a) === String(b);
  return a === b;
}

/** Check if a value exists in a keys array with optional loose matching. */
function keysIncludes(
  keys: Array<string | number>,
  val: string | number,
  loose: boolean,
): boolean {
  if (loose) return keys.some((k) => String(k) === String(val));
  return keys.includes(val);
}

const Select = (baseprops: SelectProps) => {
  const { select } = useContext(GlobalContext);
  const props = mergeContextToProps(baseprops, select);
  const {
    prefixCls = 'yee-select',
    options = [],
    placement = 'bottomLeft',
    mode,
    value,
    defaultValue,
    optionFilterProp = 'label',
    disabled,
    loading,
    autoSelectSingle,
    onChange,
    onFilter,
    virtual,
    itemHeight,
    listHeight,
    columns = 1,
    popupWidth,
    looseMatch = false,
    orphanClassName,
    orphanStyle,
    ...rest
  } = props;

  const single = mode !== 'multiple' && mode !== 'tags' ? true : false;

  const handleState = (
    value: string | number | Array<string | number>,
  ): Array<string | number> => {
    if (Array.isArray(value)) {
      return value;
    }
    if (value !== undefined && typeof value !== null && value !== '') {
      return [value];
    }
    return [];
  };

  const [mergedValue, setMergedValue] = useMergedState<any>([], {
    value,
    defaultValue,
    handleState,
  });

  const [searchValue, setSearchValue] = useState('');

  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  // Holds the virtual list API exposed by <Options>, so keyboard navigation
  // can drive the virtual viewport (only populated when `virtual` is on).
  const virtualApiRef = useRef<{
    scrollToIndex: (index: number) => void;
  } | null>(null);
  const handleVirtualScrollToIndex = useCallback((index: number) => {
    virtualApiRef.current?.scrollToIndex(index);
  }, []);

  // Flat leaf options across groups — drives value lookup, the Selector's
  // display backfill and custom filtering.
  const allLeaves = useMemo(() => flattenOptions(options).leaves, [options]);

  // autoSelectSingle: select the only leaf while the value is empty. The ref
  // suppresses re-firing on every render (inline options/onChange identities
  // change constantly); it is cleared when the user clears a previous
  // selection so the auto-select re-applies, but not while a controlled
  // parent keeps the value empty despite our onChange.
  const autoSelectedRef = useRef<{ key: string | number } | null>(null);
  const prevAutoValueRef = useRef<Array<string | number>>(mergedValue);
  useEffect(() => {
    if (
      prevAutoValueRef.current.length > 0 &&
      mergedValue.length === 0 &&
      autoSelectedRef.current !== null
    ) {
      autoSelectedRef.current = null;
    }
    prevAutoValueRef.current = mergedValue;

    if (!autoSelectSingle || !single) return;
    if (mergedValue.length > 0) return;
    if (allLeaves.length !== 1) return;
    const only = allLeaves[0];
    if (only.disabled) return;
    if (autoSelectedRef.current?.key === only.value) return;
    autoSelectedRef.current = { key: only.value };
    setMergedValue([only.value]);
    onChange?.(only.value, only);
  }, [
    autoSelectSingle,
    single,
    allLeaves,
    mergedValue,
    setMergedValue,
    onChange,
  ]);

  const getOptions = (keys: string | number | Array<string | number>) => {
    if (keys === '' || keys === null) {
      return undefined;
    }
    if (Array.isArray(keys)) {
      if (keys.length === 0) {
        return [];
      }
      return keys.map((key) => {
        const opt = allLeaves.find((o) =>
          matchValue(o.value, key, looseMatch),
        );
        return opt ?? { value: key, label: String(key) };
      });
    }

    return (
      allLeaves.find((opt) => matchValue(opt.value, keys, looseMatch)) ?? {
        value: keys,
        label: String(keys),
      }
    );
  };

  const handleSelect = (
    key: string | number,
    e?: React.MouseEvent | React.KeyboardEvent,
  ) => {
    let keys;
    if (single) {
      setMergedValue([key]);
      keys = key;
      setSearchValue('');
      setOpen(false);
    } else {
      if (keysIncludes(mergedValue, key, looseMatch)) {
        keys = mergedValue.filter(
          (k: string | number) => !matchValue(k, key, looseMatch),
        );
      } else {
        keys = [...mergedValue, key];
      }
      setMergedValue(keys);

      if (e) {
        e.stopPropagation();
      }
    }
    const opts = getOptions(keys);
    onChange?.(keys, opts);
  };

  const handleClear = () => {
    setMergedValue([]);
    onChange?.(single ? '' : [], single ? undefined : []);
  };

  const handleRemove = (option: Option) => {
    const keys = mergedValue.filter(
      (k: string | number) => !matchValue(k, option.value, looseMatch),
    );
    const filteredOpts = getOptions(keys);
    setMergedValue(keys);
    const key = single ? keys[0] : keys;
    onChange?.(key, filteredOpts);
  };

  const handleSearch = (v: string) => {
    setSearchValue(v);
  };

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
  };

  const filteredOpts = useMemo(() => {
    if (!searchValue) {
      return options;
    }
    if (onFilter) {
      // Custom filters receive flat leaf options; grouping is restored by
      // identity, so returned options must be the original objects.
      return regroupOptions(onFilter(searchValue, allLeaves), options);
    }
    const low = String(searchValue).toLowerCase();
    const matches = (item: Option) => {
      const label = item[optionFilterProp].toLowerCase();
      return label.includes(low);
    };
    // Filter each group's children; drop groups left with no children.
    return options
      .map((option): OptionOrGroup =>
        isGroupOption(option)
          ? { ...option, options: option.options.filter(matches) }
          : option,
      )
      .filter((option) =>
        isGroupOption(option) ? option.options.length > 0 : matches(option),
      );
  }, [searchValue, optionFilterProp, options, onFilter, allLeaves]);

  // Keyboard navigation only walks selectable leaves, so group headers
  // never take focus.
  const filteredLeaves = useMemo(
    () => flattenOptions(filteredOpts).leaves,
    [filteredOpts],
  );

  // Get keyboard handler for the input
  const { focusedKey, onKeyDown } = useSelectKeyboard({
    options: filteredLeaves,
    open,
    selectedKeys: mergedValue,
    columns,
    looseMatch,
    onSelect: handleSelect,
    onClose: () => setOpen(false),
    onOpenChange: handleOpenChange,
    containerRef: popupRef as React.RefObject<HTMLDivElement>,
    scrollToIndex: virtual ? handleVirtualScrollToIndex : undefined,
  });

  const popup = (
    <Options
      prefixCls={prefixCls}
      multiple={mode === 'multiple' || mode === 'tags'}
      options={filteredOpts}
      focusedKey={focusedKey}
      selectedKeys={mergedValue}
      dataTestId={rest['data-testid']}
      onSelect={handleSelect}
      ref={popupRef}
      virtual={virtual}
      itemHeight={itemHeight}
      listHeight={listHeight}
      virtualApiRef={virtualApiRef}
      columns={columns}
      looseMatch={looseMatch}
    />
  );

  return (
    <Trigger
      {...rest}
      placement={placement}
      popup={popup}
      stretch={popupWidth ? undefined : 'width'}
      popupStyle={popupWidth ? { width: popupWidth } : undefined}
      open={disabled ? false : open}
      onOpenChange={handleOpenChange}
    >
      <Selector
        {...Omit(rest, ['forceRender'])}
        mode={mode}
        value={searchValue}
        options={allLeaves}
        open={open}
        disabled={disabled}
        loading={loading}
        selectedKeys={mergedValue}
        onOpenChange={handleOpenChange}
        onClear={handleClear}
        onRemove={handleRemove as any}
        onSearch={handleSearch}
        onKeyDown={onKeyDown}
        orphanClassName={orphanClassName}
        orphanStyle={orphanStyle}
        looseMatch={looseMatch}
      />
    </Trigger>
  );
};

export default Select;
