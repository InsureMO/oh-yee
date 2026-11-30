import clsx from 'clsx';
import React, {
  forwardRef,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GlobalContext } from '../Config-Provider';
import useLayoutEffect, {
  useLayoutUpdateEffect,
} from '../hooks/useLayoutEffect';
import useMergedState from '../hooks/useMergedState';
import Input from '../Input';
import List, { ListItemProps } from '../List';
import Trigger from '../Trigger';
import mergeContextToProps from '../utils/mergeContextToProps';
import type { AutoCompleteOption, AutoCompleteProps } from './interface';
import './style/index.less';

type TextInputElement = HTMLInputElement | HTMLTextAreaElement;

const isNil = (v: unknown) => v === null || v === undefined;

const normalizeText = (v: unknown) => (isNil(v) ? '' : String(v));

const defaultFilter = (inputValue: string, option: AutoCompleteOption) => {
  const keyword = inputValue.toLowerCase();
  return (
    String(option.value).toLowerCase().includes(keyword) ||
    (!isNil(option.label) &&
      String(option.label).toLowerCase().includes(keyword))
  );
};

/** 子控件可能把 ref 转发到外层容器，这里找到真正可输入的元素 */
function getTextInput(node: HTMLElement | null): TextInputElement | null {
  if (!node) return null;
  if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') {
    return node as TextInputElement;
  }
  return node.querySelector<TextInputElement>('input, textarea');
}

function setRef<T>(ref: React.Ref<T> | null | undefined, node: T | null) {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref) {
    (ref as React.RefObject<T | null>).current = node;
  }
}

/**
 * 把多个 ref 合成一个稳定的回调 ref：identity 不随渲染变化，
 * 使用方传内联回调 ref 也不会每次渲染都收到一次 null/node 往返
 */
function useComposedRefs<T>(...refs: Array<React.Ref<T> | null | undefined>) {
  const refsRef = useRef(refs);
  refsRef.current = refs;
  return useCallback((node: T | null) => {
    refsRef.current.forEach((ref) => setRef(ref, node));
  }, []);
}

/**
 * 输入自动完成。下拉行为通过 DOM 事件冒泡驱动（focus/input/keydown），
 * 可以包裹任意输入控件（Input、InputNumber、Input.TextArea）。值链路上
 * AutoComplete 自身实现 value/onChange，可直接作为 Form.Field 的子节点。
 */
const AutoComplete = forwardRef<TextInputElement, AutoCompleteProps>(
  (baseProps, ref) => {
    const { autocomplete: contextValue } = useContext(GlobalContext);
    const props = mergeContextToProps(baseProps, contextValue);

    const {
      prefixCls = 'yee-auto-complete',
      className,
      style,
      placeholder,
      options,
      children,
      value,
      defaultValue,
      disabled,
      id,
      name,
      'data-testid': dataTestId,
      onChange,
      onSelect,
      onSearch,
      onFocus,
      onBlur,
      onClick,
      filterOption = true,
      textToValue,
      optionRender,
      notFoundContent,
      ...rest
    } = props;

    const [mergedValue, setMergedValue] = useMergedState<unknown>(undefined, {
      value,
      defaultValue,
      onChange,
    });
    // 过滤关键词：聚焦时清空（列出全部候选），输入时取输入框的原始文本
    const [text, setText] = useState('');
    const [open, setOpen] = useState(false);
    // 方向键选中的候选（选项 value 的字符串形式），null 表示没有选中项
    const [activeKey, setActiveKey] = useState<string | null>(null);
    // 受控用法判定（与 useMergedState 的 hasValue 口径一致）
    const isControlled = value !== undefined;
    // IME 组合中（拼音输入）：组合期间渲染值跟随组合文本，避免受控回显打断组合
    // （组合一旦被 DOM 改写打断，已输入的拼音会落成字母）
    const composingRef = useRef(false);
    const [composingText, setComposingText] = useState<string | null>(null);
    // 重复选中当前值时用它重挂子控件，见 selectOption
    const [resetKey, setResetKey] = useState(0);
    const pendingFocusRef = useRef(false);
    const restoringFocusRef = useRef(false);

    const inputRef = useRef<TextInputElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);

    // Trigger 会覆盖其直接子元素的 ref，所以 ref 不能挂在包裹层上，
    // 而是跟着子控件的输入框走（默认 Input 同理）
    const childElement = React.isValidElement(children) ? children : null;
    const childProps = (childElement?.props ?? {}) as Record<string, unknown>;
    const mergedInputRef = useComposedRefs<TextInputElement>(
      ref as React.Ref<TextInputElement>,
      childProps.ref as React.Ref<TextInputElement> | undefined,
      inputRef as React.RefObject<TextInputElement>,
    );

    const baseId = useId();
    // 输入框的 id：子控件自己的 > 使用方传入的（Form.Field 注入）> 自动生成
    const inputId = (childProps.id ?? id ?? `${baseId}-input`) as string;
    const listboxId = `${baseId}-listbox`;
    const getOptionId = (index: number) => `${baseId}-option-${index}`;

    // 组合期间渲染值跟随组合文本，其余时间跟随受控值
    const childValue = composingText !== null ? composingText : mergedValue;

    const filtered = useMemo(() => {
      const list = options ?? [];
      if (filterOption === false) return list;
      const matcher =
        typeof filterOption === 'function' ? filterOption : defaultFilter;
      return list.filter((opt) => matcher(text, opt));
    }, [options, text, filterOption]);

    const canOpen = (options?.length ?? 0) > 0 || !isNil(notFoundContent);
    const showEmpty = filtered.length === 0 && !isNil(notFoundContent);
    const showPopup = open && !disabled && (filtered.length > 0 || showEmpty);
    const hasEnabledOption = filtered.some((opt) => !opt.disabled);
    const activeIndex =
      activeKey === null
        ? -1
        : filtered.findIndex((opt) => String(opt.value) === activeKey);

    // 清除按钮、步进、回车提交后的格式化、外部设值都会在没有 input 事件的情况下
    // 改变输入框文本，这里让过滤关键词跟上当前值
    useLayoutUpdateEffect(() => {
      setText(normalizeText(childValue));
    }, [childValue]);

    // 重挂子控件后，把焦点和光标放回输入框末尾
    useLayoutEffect(() => {
      if (!pendingFocusRef.current) return;
      pendingFocusRef.current = false;
      const el = getTextInput(inputRef.current as HTMLElement | null);
      if (!el) return;
      restoringFocusRef.current = true;
      el.focus();
      restoringFocusRef.current = false;
      const end = el.value.length;
      try {
        (el as HTMLInputElement).setSelectionRange(end, end);
      } catch {
        // 不支持选区的输入类型忽略
      }
    }, [resetKey]);

    // 方向键移到的候选滚动到可视范围内（只滚弹层自身，不动页面）
    useLayoutEffect(() => {
      if (activeIndex === -1) return;
      const container = popupRef.current;
      const option =
        container?.querySelectorAll<HTMLElement>('[role="option"]')[
          activeIndex
        ];
      if (!container || !option) return;
      const containerRect = container.getBoundingClientRect();
      const optionRect = option.getBoundingClientRect();
      if (optionRect.bottom > containerRect.bottom) {
        container.scrollTop += optionRect.bottom - containerRect.bottom;
      } else if (optionRect.top < containerRect.top) {
        container.scrollTop -= containerRect.top - optionRect.top;
      }
    }, [activeIndex, showPopup]);

    const selectOption = (option: AutoCompleteOption) => {
      if (option.disabled) return;
      const raw = String(option.value);
      const nextValue = textToValue ? textToValue(raw) : option.value;
      const input = getTextInput(inputRef.current);
      // 值没变时（重复选中当前值对应的选项）子控件收不到任何更新，输入框里留着的
      // 还是敲到一半的文本，失焦时会被当成输入提交。重挂子控件让它按 value 重新
      // 初始化显示
      if (Object.is(nextValue, mergedValue) && input && input.value !== raw) {
        pendingFocusRef.current = true;
        setResetKey((key) => key + 1);
      }
      setMergedValue(nextValue);
      setText(raw);
      setActiveKey(null);
      setOpen(false);
      onSearch?.(raw);
      onSelect?.(raw, option);
    };

    const handleChildChange = (v: unknown) => {
      if (composingRef.current && isControlled) {
        // 组合期间：渲染值跟随组合文本（clone 的 value 用 composingText，
        // 消除受控回路的滞后），同时照常外发 onChange 保持受控值同步——
        // 若抑制 onChange，React 19 会在事件收尾把「滞后的受控值」恢复
        // 写回 DOM，组合文本被清掉、已输入拼音落成字母
        setComposingText(String(v));
        setMergedValue(v);
        return;
      }
      setMergedValue(v);
    };

    const handleCompositionStart = () => {
      composingRef.current = true;
    };

    const handleCompositionEnd = () => {
      composingRef.current = false;
      setComposingText(null);
    };

    const handleWrapperFocus = (e: React.FocusEvent<HTMLDivElement>) => {
      // selectOption 重挂子控件后补回焦点，不算一次新的聚焦
      if (restoringFocusRef.current) return;
      // 聚焦时列出全部候选，输入后再按输入内容过滤
      setText('');
      setActiveKey(null);
      if (canOpen) setOpen(true);
      onFocus?.(e);
    };

    const handleWrapperBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setOpen(false);
        setActiveKey(null);
      }
      onBlur?.(e);
    };

    // Esc / 选中后焦点仍留在输入框里，再点一次不会触发 focus 事件，这里补上
    // 重新展开（只开不关，不与聚焦展开冲突）。点在清除按钮、步进按钮上不算
    const handleWrapperClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      const isTextInput =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
      if (isTextInput && !disabled && !open && canOpen) {
        setText('');
        setActiveKey(null);
        setOpen(true);
      }
      onClick?.(e);
    };

    // 原始文本直接取自原生 input 事件，绕开 InputNumber 等控件的值解析层；
    // 选中回填后继续输入时应重新弹出候选。组合镜像存在期间同步镜像与 DOM
    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') return;
      const rawValue = (target as TextInputElement).value;
      if (composingText !== null) {
        setComposingText(rawValue);
      }
      setText(rawValue);
      setActiveKey(null);
      if (canOpen) setOpen(true);
      onSearch?.(rawValue);
    };

    // 方向键在可用候选间循环移动，跳过禁用项
    const moveActive = (direction: 1 | -1) => {
      const enabled = filtered.filter((opt) => !opt.disabled);
      const currentIndex = enabled.findIndex(
        (opt) => String(opt.value) === activeKey,
      );
      // 没有选中项时，↓ 落在第一项、↑ 落在最后一项
      const base =
        currentIndex === -1 ? (direction === 1 ? -1 : 0) : currentIndex;
      const nextIndex = (base + direction + enabled.length) % enabled.length;
      setActiveKey(String(enabled[nextIndex].value));
    };

    // 捕获阶段拦截，子控件（如 InputNumber 的回车提交、方向键步进）和外层
    // 弹层都收不到被接管的按键。只在下拉确实展示时生效；IME 组合期间
    // （拼音选词）全部放行
    const handleKeyDownCapture = (e: React.KeyboardEvent) => {
      if (!showPopup) return;
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;

      if (e.key === 'Escape') {
        // 只关下拉，不冒泡到 Dialog/Drawer 的 Esc 监听
        e.stopPropagation();
        setOpen(false);
        return;
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hasEnabledOption) {
        e.preventDefault();
        e.stopPropagation();
        moveActive(e.key === 'ArrowDown' ? 1 : -1);
        return;
      }
      if (e.key === 'Enter' && activeIndex !== -1) {
        // 仅当用户用方向键明确停在某个候选上时才接管 Enter，否则放行
        // （表单提交、InputNumber 回车提交）
        e.preventDefault();
        e.stopPropagation();
        selectOption(filtered[activeIndex]);
      }
    };

    const handleListClick = (item: ListItemProps) => {
      const option = filtered[item.key as number];
      if (option) selectOption(option);
    };

    // 落在输入框上的无障碍属性：combobox 展开状态与当前候选
    const controlAttrs: Record<string, unknown> = {
      ref: mergedInputRef,
      value: childValue,
      onChange: handleChildChange,
      role: 'combobox',
      'aria-haspopup': 'listbox',
      'aria-expanded': showPopup,
      'aria-autocomplete': 'list',
      'aria-controls': showPopup ? listboxId : undefined,
      'aria-activedescendant':
        showPopup && activeIndex !== -1 ? getOptionId(activeIndex) : undefined,
      // Form.Field 注入的 id / name / disabled / data-testid 与 placeholder 应落在
      // 输入框上（label 关联、禁用、测试定位），子控件自己声明的优先
      id: inputId,
      autoComplete: childProps.autoComplete ?? 'off',
    };
    (
      [
        ['name', name],
        ['disabled', disabled],
        ['placeholder', placeholder],
        ['data-testid', dataTestId],
      ] as const
    ).forEach(([key, inherited]) => {
      if (childProps[key] === undefined && inherited !== undefined) {
        controlAttrs[key] = inherited;
      }
    });

    let control: React.ReactNode;
    if (childElement) {
      control = React.cloneElement(
        childElement as React.ReactElement<Record<string, unknown>>,
        { ...controlAttrs, key: resetKey },
      );
    } else {
      control = (
        <Input
          key={resetKey}
          {...(controlAttrs as unknown as React.ComponentProps<typeof Input>)}
          value={normalizeText(childValue)}
        />
      );
    }

    const listItems: Array<ListItemProps> = filtered.map((opt, index) => ({
      key: index,
      className: `${prefixCls}-option`,
      label: optionRender ? optionRender(opt) : opt.label,
      disabled: opt.disabled,
      role: 'option',
      id: getOptionId(index),
      'aria-selected': index === activeIndex || undefined,
      'aria-disabled': opt.disabled || undefined,
      // List 逐项比较 item 自带的 focusedKey 与自身 key 来决定高亮
      focusedKey: index === activeIndex ? index : undefined,
    }));

    const popup = (
      <div
        ref={popupRef}
        className={`${prefixCls}-popup`}
        // 选项上按下时阻止焦点移出输入框，否则 blur 会先关掉下拉
        onMouseDown={(e) => e.preventDefault()}
      >
        {filtered.length > 0 ? (
          <List
            // listbox 直接挂在 <ul> 上，保证 role="option" 是它的直接子节点
            role="listbox"
            id={listboxId}
            tabIndex={-1}
            aria-labelledby={inputId}
            items={listItems}
            onClick={handleListClick}
          />
        ) : (
          notFoundContent
        )}
      </div>
    );

    // trigger 置空数组：禁用 rc 的 click 翻转（真实点击输入框时 focus 先开、
    // click 又请求关，会闪现后立即收起）；hideOnClick 关掉弹层内的通用点击
    // 关闭。开关完全由 focus/blur/点击输入框/Esc/选中驱动，点击外部时 blur
    // 负责关闭
    return (
      <Trigger
        popup={popup}
        open={showPopup}
        placement="bottom"
        stretch="width"
        trigger={[]}
        hideOnClick={false}
        onOpenChange={setOpen}
      >
        <div
          {...rest}
          className={clsx(prefixCls, className, {
            [`${prefixCls}-disabled`]: disabled,
          })}
          style={style}
          onFocus={handleWrapperFocus}
          onBlur={handleWrapperBlur}
          onClick={handleWrapperClick}
          onInput={handleInput}
          onKeyDownCapture={handleKeyDownCapture}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
        >
          {control}
        </div>
      </Trigger>
    );
  },
);

AutoComplete.displayName = 'AutoComplete';

export default AutoComplete;
