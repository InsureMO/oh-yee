// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// act 需要（仓库无全局 vitest setup，逐文件声明）
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

import Field from '../Form/Field';
import FieldContext from '../Form/FieldContext';
import { FormStore } from '../Form/form-store';
import FormContext from '../Form/FormContext';
import useEsc from '../hooks/useEsc';
import InputNumber from '../InputNumber/input-number';
import AutoComplete from './auto-complete';
import type { AutoCompleteOption } from './interface';

const cities: Array<AutoCompleteOption> = [
  { value: 'Beijing', label: '北京' },
  { value: 'Shanghai', label: '上海' },
  { value: 'Shenzhen', label: '深圳' },
  { value: 'Hangzhou', label: '杭州' },
];
const rates: Array<AutoCompleteOption> = [
  { value: 'All', label: 'All' },
  { value: '0.05', label: '5%' },
  { value: '0.15', label: '15%' },
];
const toRate = (text: string) =>
  text === 'All' ? 'All' : text === '' ? null : Number(text);

const getInput = (root: ParentNode = document.body) =>
  root.querySelector('input') as HTMLInputElement;
const tick = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
// 组件逻辑依赖真实的 focus / blur 事件，不能用 fireEvent.focusIn
const focus = async (el: HTMLElement) => {
  await act(async () => {
    el.focus();
    await tick();
  });
};
const blur = async (el: HTMLElement) => {
  await act(async () => {
    el.blur();
    await tick();
  });
};
// 真实敲键对应原生 input 事件（组件的 onInput 和 React onChange 都挂在它上面）
const type = (input: HTMLElement, value: string) =>
  fireEvent.input(input, { target: { value } });
const key = (input: HTMLElement, k: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(input, { key: k, ...init });

// 弹层关闭后 rc-trigger 会保留 DOM，是否展示看外层 trigger 的 hidden 类
const getPopup = () =>
  document.querySelector('.yee-auto-complete-popup') as HTMLElement | null;
const isOpen = () => {
  const popup = getPopup();
  return (
    !!popup &&
    !popup.closest('.yee-trigger')!.classList.contains('yee-trigger-hidden')
  );
};
const getOptions = () =>
  Array.from(
    document.querySelectorAll('.yee-auto-complete-popup li[role="option"]'),
  ) as HTMLElement[];
const optionTexts = () => getOptions().map((li) => li.textContent);
const waitOpen = () =>
  waitFor(() => {
    if (!isOpen()) throw new Error('下拉未展开');
  });
const waitClosed = () =>
  waitFor(() => {
    if (isOpen()) throw new Error('下拉未关闭');
  });
const clickOption = async (text: string) => {
  await waitOpen();
  const li = getOptions().find((el) => el.textContent === text);
  if (!li)
    throw new Error(`候选「${text}」不存在：${optionTexts().join('、')}`);
  fireEvent.click(li);
};

/** 受控的 InputNumber 场景（文档第二个 demo） */
const renderRate = (initial: number | string | null = null) => {
  const onChange = vi.fn();
  const Harness = () => {
    const [rate, setRate] = React.useState<number | string | null>(initial);
    return (
      <AutoComplete
        value={rate}
        onChange={(v) => {
          onChange(v);
          setRate(v as number | string | null);
        }}
        options={rates}
        textToValue={toRate}
      >
        <InputNumber />
      </AutoComplete>
    );
  };
  const view = render(<Harness />);
  // 重挂子控件会替换 input 节点，每次都重新取
  return { ...view, onChange, input: () => getInput(view.container) };
};

const renderInField = (
  children: React.ReactElement,
  fieldProps: { disabled?: boolean } = {},
) => {
  const formStore = new FormStore();
  const store = formStore.getForm();
  const validateField = vi.spyOn(store, 'validateField');
  const view = render(
    <FormContext.Provider value={{ prefixCls: 'yee-form' } as const}>
      <FieldContext.Provider value={store}>
        <Field name="city" label="城市" {...fieldProps}>
          {children}
        </Field>
      </FieldContext.Provider>
    </FormContext.Provider>,
  );
  return { ...view, validateField, input: getInput(view.container) };
};

beforeEach(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof window.matchMedia === 'undefined') {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  }
});

afterEach(cleanup);

describe('AutoComplete', () => {
  describe('候选展示', () => {
    it('聚焦时列出全部候选，输入后按输入内容过滤', async () => {
      const { container } = render(<AutoComplete options={cities} />);
      const input = getInput(container);

      await focus(input);
      await waitOpen();
      expect(optionTexts()).toEqual(['北京', '上海', '深圳', '杭州']);

      type(input, '北');
      expect(optionTexts()).toEqual(['北京']);

      // 按 value 匹配
      type(input, 'Sh');
      expect(optionTexts()).toEqual(['上海', '深圳']);
      // 也按 label 匹配
      type(input, '海');
      expect(optionTexts()).toEqual(['上海']);
    });

    it('受控且已有值时，聚焦同样列出全部候选', async () => {
      const { container } = render(
        <AutoComplete value="Shanghai" onChange={() => {}} options={cities} />,
      );
      const input = getInput(container);

      await focus(input);
      await waitOpen();
      expect(input.value).toBe('Shanghai');
      expect(optionTexts()).toHaveLength(4);
    });

    it('filterOption 为 false 时不过滤', async () => {
      const { container } = render(
        <AutoComplete options={cities} filterOption={false} />,
      );
      await focus(getInput(container));
      await waitOpen();
      type(getInput(container), '北');
      expect(optionTexts()).toHaveLength(4);
    });

    it('filterOption 为函数时按返回值过滤', async () => {
      const { container } = render(
        <AutoComplete
          options={cities}
          filterOption={(inputValue, option) =>
            option.value.startsWith(inputValue)
          }
        />,
      );
      await focus(getInput(container));
      await waitOpen();
      type(getInput(container), 'Sh');
      expect(optionTexts()).toEqual(['上海', '深圳']);
    });

    it('没有匹配候选时默认收起下拉', async () => {
      const { container } = render(<AutoComplete options={cities} />);
      const input = getInput(container);
      await focus(input);
      await waitOpen();

      type(input, 'zzz');
      await waitClosed();
    });

    it('提供 notFoundContent 时，没有匹配候选展示它，Esc 关闭', async () => {
      const { container } = render(
        <AutoComplete options={cities} notFoundContent="没有匹配的候选" />,
      );
      const input = getInput(container);
      await focus(input);
      await waitOpen();

      type(input, 'zzz');
      expect(getPopup()!.textContent).toBe('没有匹配的候选');

      key(input, 'Escape');
      await waitClosed();
    });

    it('disabled 时输入框禁用', () => {
      const { container, rerender } = render(
        <AutoComplete disabled options={cities} />,
      );
      expect(getInput(container).disabled).toBe(true);

      rerender(
        <AutoComplete disabled options={cities}>
          <InputNumber />
        </AutoComplete>,
      );
      expect(getInput(container).disabled).toBe(true);
    });
  });

  describe('选中', () => {
    it('点击候选回填并触发 onSelect / onChange / onSearch，随后关闭下拉', async () => {
      const onSelect = vi.fn();
      const onChange = vi.fn();
      const onSearch = vi.fn();
      const { container } = render(
        <AutoComplete
          options={cities}
          onSelect={onSelect}
          onChange={onChange}
          onSearch={onSearch}
        />,
      );
      const input = getInput(container);

      await focus(input);
      type(input, '北');
      await clickOption('北京');

      expect(input.value).toBe('Beijing');
      expect(onSelect).toHaveBeenCalledTimes(1);
      // 第二个参数是使用方传入的原始 option 对象
      expect(onSelect.mock.calls[0][0]).toBe('Beijing');
      expect(onSelect.mock.calls[0][1]).toBe(cities[0]);
      expect(onChange.mock.calls.map((c) => c[0])).toEqual(['北', 'Beijing']);
      expect(onSearch.mock.calls.map((c) => c[0])).toEqual(['北', 'Beijing']);
      await waitClosed();
    });

    it('重复选中当前值不会重复触发 onChange', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <AutoComplete value="Beijing" onChange={onChange} options={cities} />,
      );
      await focus(getInput(container));
      await clickOption('北京');
      expect(onChange).not.toHaveBeenCalled();
      await waitClosed();
    });

    it('optionRender 自定义的候选可以选中', async () => {
      const onSelect = vi.fn();
      const { container } = render(
        <AutoComplete
          options={cities}
          onSelect={onSelect}
          optionRender={(option) => (
            <strong data-testid="custom-option">{option.label}</strong>
          )}
        />,
      );
      await focus(getInput(container));
      await waitOpen();

      const custom = getOptions()[0].querySelector(
        '[data-testid="custom-option"]',
      );
      expect(custom).not.toBeNull();
      fireEvent.click(custom as HTMLElement);
      expect(onSelect.mock.calls[0][0]).toBe('Beijing');
    });

    it('禁用的候选不可选中，点击后下拉保持展开', async () => {
      const onSelect = vi.fn();
      const { container } = render(
        <AutoComplete
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B', disabled: true },
          ]}
          onSelect={onSelect}
        />,
      );
      const input = getInput(container);
      await focus(input);
      await waitOpen();

      fireEvent.click(getOptions()[1]);
      expect(onSelect).not.toHaveBeenCalled();
      expect(input.value).toBe('');
      expect(isOpen()).toBe(true);
    });
  });

  describe('包裹 InputNumber', () => {
    it('改了文本后重新选中当前值：输入框按选中值刷新，失焦后值不变', async () => {
      const r = renderRate(0.05);
      await focus(r.input());
      type(r.input(), '5');
      await clickOption('5%');

      const input = r.input();
      expect(input.value).toBe('0.05');
      // 重挂子控件后焦点回到输入框
      expect(document.activeElement).toBe(input);
      await waitClosed();
      // 值本来就是 0.05
      expect(r.onChange).not.toHaveBeenCalled();

      await blur(input);
      // 失焦不会把残留的「5」当成输入提交
      expect(r.onChange).not.toHaveBeenCalled();
    });

    it('清空后重新选中非数值选项：失焦后仍是选中的值', async () => {
      const r = renderRate();
      await focus(r.input());
      await clickOption('All');
      expect(r.input().value).toBe('All');
      await waitClosed();

      type(r.input(), '');
      await clickOption('All');
      expect(r.input().value).toBe('All');
      await waitClosed();

      await blur(r.input());
      expect(r.onChange.mock.calls.map((c) => c[0])).toEqual(['All']);
    });

    it('先选 All 再选回数值：输入框与值一致，失焦后不变', async () => {
      const r = renderRate(0.05);
      await focus(r.input());

      type(r.input(), '');
      await clickOption('All');
      expect(r.input().value).toBe('All');
      await waitClosed();

      type(r.input(), '5');
      await clickOption('5%');
      expect(r.input().value).toBe('0.05');
      await waitClosed();

      await blur(r.input());
      expect(r.onChange.mock.calls.map((c) => c[0])).toEqual(['All', 0.05]);
    });

    it('输入匹配不到候选时，Enter 交给 InputNumber 提交', async () => {
      const r = renderRate();
      await focus(r.input());

      type(r.input(), '7');
      await waitClosed();
      key(r.input(), 'Enter');

      expect(r.input().value).toBe('7');
      expect(r.onChange.mock.calls.map((c) => c[0])).toEqual([7]);
    });

    it('通过 textToValue 提交数值', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <AutoComplete options={rates} onChange={onChange} textToValue={toRate}>
          <InputNumber />
        </AutoComplete>,
      );
      await focus(getInput(container));
      await clickOption('5%');

      expect(getInput(container).value).toBe('0.05');
      expect(onChange.mock.calls.map((c) => c[0])).toEqual([0.05]);
    });

    it('清除后下拉列出全部候选', async () => {
      const { container } = render(
        <AutoComplete defaultValue={0.05} options={rates}>
          <InputNumber allowClear />
        </AutoComplete>,
      );
      const input = getInput(container);
      await focus(input);
      await waitOpen();

      type(input, '0.15');
      expect(optionTexts()).toEqual(['15%']);

      // 清除按钮改值但不产生 input 事件
      fireEvent.click(
        container.querySelector('.yee-input-number-clear') as HTMLElement,
      );
      expect(getInput(container).value).toBe('');
      expect(optionTexts()).toEqual(['All', '5%', '15%']);
    });

    it('默认 Input 点清除后，再次聚焦列出全部候选', async () => {
      const { container } = render(<AutoComplete options={cities} />);
      const input = getInput(container);
      await focus(input);
      type(input, '北');
      await clickOption('北京');
      expect(input.value).toBe('Beijing');
      await waitClosed();

      await blur(input);
      fireEvent.click(
        container.querySelector('.yee-input-clear') as HTMLElement,
      );
      expect(input.value).toBe('');

      await focus(input);
      await waitOpen();
      expect(optionTexts()).toHaveLength(4);
    });
  });

  describe('键盘', () => {
    const navigable: Array<AutoCompleteOption> = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
      { value: 'c', label: 'C' },
    ];

    it('↓ / ↑ 在可用候选间循环移动，Enter 选中', async () => {
      const onSelect = vi.fn();
      const { container } = render(
        <AutoComplete options={navigable} onSelect={onSelect} />,
      );
      const input = getInput(container);
      await focus(input);
      await waitOpen();
      // 没有用方向键时不默认选中任何一项
      expect(input.getAttribute('aria-activedescendant')).toBeNull();

      const activeId = () => input.getAttribute('aria-activedescendant');
      // List 逐项比较 focusedKey 决定高亮，aria 之外视觉上也要能看出停在哪一项
      const highlighted = () =>
        getOptions()
          .filter((li) => li.classList.contains('yee-list-item-focused'))
          .map((li) => li.textContent);
      expect(highlighted()).toEqual([]);

      key(input, 'ArrowDown');
      expect(activeId()).toBe(getOptions()[0].id);
      expect(getOptions()[0].getAttribute('aria-selected')).toBe('true');
      expect(highlighted()).toEqual(['A']);

      // 跳过禁用项
      key(input, 'ArrowDown');
      expect(activeId()).toBe(getOptions()[2].id);
      expect(highlighted()).toEqual(['C']);

      // 循环
      key(input, 'ArrowDown');
      expect(activeId()).toBe(getOptions()[0].id);
      key(input, 'ArrowUp');
      expect(activeId()).toBe(getOptions()[2].id);

      key(input, 'Enter');
      expect(input.value).toBe('c');
      expect(onSelect.mock.calls[0][0]).toBe('c');
      await waitClosed();
    });

    it('没有用方向键停在候选上时，Enter 不被接管', async () => {
      const outerKey = vi.fn();
      const { container } = render(
        <div onKeyDown={(e) => outerKey(e.key)}>
          <AutoComplete options={cities} />
        </div>,
      );
      await focus(getInput(container));
      await waitOpen();

      key(getInput(container), 'Enter');
      expect(outerKey).toHaveBeenCalledWith('Enter');
      expect(getInput(container).value).toBe('');
    });

    it('下拉未展示时，Esc 和方向键不被拦截', async () => {
      const outerKey = vi.fn();
      const { container } = render(
        <div onKeyDown={(e) => outerKey(e.key)}>
          <AutoComplete options={rates}>
            <InputNumber />
          </AutoComplete>
        </div>,
      );
      const input = getInput(container);
      await focus(input);

      // 提交 7：匹配不到任何候选，下拉收起
      type(input, '7');
      await waitClosed();
      key(input, 'Enter');
      expect(outerKey).toHaveBeenCalledWith('Enter');

      // 方向键回到 InputNumber 的步进
      key(input, 'ArrowUp');
      expect(input.value).toBe('8');
      expect(outerKey).toHaveBeenCalledWith('ArrowUp');

      // Esc 能到达外层（如 Dialog）
      key(input, 'Escape');
      expect(outerKey).toHaveBeenCalledWith('Escape');
    });

    it('Esc 关闭下拉，且不冒泡到外层', async () => {
      const onEsc = vi.fn();
      const Harness = () => {
        useEsc({ onEsc });
        return <AutoComplete options={cities} />;
      };
      const { container } = render(<Harness />);
      const input = getInput(container);
      await focus(input);
      await waitOpen();

      key(input, 'Escape');
      await waitClosed();
      expect(onEsc).not.toHaveBeenCalled();
    });

    it('Esc 关闭后，再点一次仍在聚焦中的输入框会重新展开并列出全部候选', async () => {
      const { container } = render(
        <AutoComplete value="Shanghai" onChange={() => {}} options={cities} />,
      );
      const input = getInput(container);
      await focus(input);
      type(input, '海');
      expect(optionTexts()).toEqual(['上海']);

      key(input, 'Escape');
      await waitClosed();
      // 焦点还在输入框里，不会再触发 focus 事件
      expect(document.activeElement).toBe(input);

      fireEvent.click(input);
      await waitOpen();
      expect(optionTexts()).toHaveLength(4);
    });

    it('下拉已展开时点击输入框不会重置过滤，点清除按钮不会展开', async () => {
      const outerClick = vi.fn();
      const { container } = render(
        <AutoComplete options={cities} onClick={outerClick} />,
      );
      const input = getInput(container);
      await focus(input);
      type(input, '海');
      expect(optionTexts()).toEqual(['上海']);

      fireEvent.click(input);
      expect(optionTexts()).toEqual(['上海']);
      expect(outerClick).toHaveBeenCalledTimes(1);

      await blur(input);
      fireEvent.click(
        container.querySelector('.yee-input-clear') as HTMLElement,
      );
      expect(outerClick).toHaveBeenCalledTimes(2);
      await act(async () => {
        await tick();
      });
      expect(isOpen()).toBe(false);
    });

    it('IME 组合期间的按键不被拦截', async () => {
      const outerKey = vi.fn();
      const { container } = render(
        <div onKeyDown={(e) => outerKey(e.key)}>
          <AutoComplete options={cities} />
        </div>,
      );
      await focus(getInput(container));
      await waitOpen();

      key(getInput(container), 'Escape', { isComposing: true });
      expect(outerKey).toHaveBeenCalledWith('Escape');
      expect(isOpen()).toBe(true);
    });
  });

  describe('Form 与 ref', () => {
    it('Form.Field 注入的 onBlur 会被调用（失焦校验）', async () => {
      const r = renderInField(<AutoComplete options={cities} />);
      await focus(r.input);
      r.validateField.mockClear();
      await blur(r.input);

      expect(r.validateField).toHaveBeenCalledWith('city', 'onBlur');
    });

    it('Form.Field 注入的 id / disabled 落在输入框上', () => {
      const r = renderInField(<AutoComplete options={cities} />, {
        disabled: true,
      });
      expect(r.input.disabled).toBe(true);
      // label 的 htmlFor 指向输入框
      expect(document.getElementById('city')).toBe(r.input);
      expect(r.container.querySelector('label')?.getAttribute('for')).toBe(
        'city',
      );
    });

    it('使用方传入的 onFocus / onBlur 会被调用', async () => {
      const onFocus = vi.fn();
      const onBlur = vi.fn();
      const { container } = render(
        <AutoComplete options={cities} onFocus={onFocus} onBlur={onBlur} />,
      );
      const input = getInput(container);
      await focus(input);
      await blur(input);
      expect(onFocus).toHaveBeenCalledTimes(1);
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('ref 指向输入框，子控件自己的 ref 也生效', () => {
      const ref = React.createRef<HTMLInputElement>();
      const childRef = React.createRef<HTMLInputElement>();
      const { container, rerender } = render(
        <AutoComplete ref={ref} options={cities} />,
      );
      expect(ref.current).toBe(getInput(container));

      rerender(
        <AutoComplete ref={ref} options={cities}>
          <InputNumber ref={childRef} />
        </AutoComplete>,
      );
      expect(ref.current).toBe(getInput(container));
      expect(childRef.current).toBe(getInput(container));
    });
  });

  describe('无障碍与 IME', () => {
    it('输入框声明 combobox 语义，候选为 role=option', async () => {
      const { container } = render(<AutoComplete options={cities} />);
      const input = getInput(container);
      expect(input.getAttribute('role')).toBe('combobox');
      expect(input.getAttribute('aria-expanded')).toBe('false');

      await focus(input);
      await waitOpen();
      expect(input.getAttribute('aria-expanded')).toBe('true');
      expect(input.getAttribute('aria-autocomplete')).toBe('list');

      // aria-controls 指向直接挂着 role=option 的 listbox
      const listbox = document.getElementById(
        input.getAttribute('aria-controls') as string,
      );
      expect(listbox?.getAttribute('role')).toBe('listbox');
      expect(listbox?.tagName).toBe('UL');
      expect(
        Array.from(listbox!.children).every(
          (li) => li.getAttribute('role') === 'option',
        ),
      ).toBe(true);
      // 不套用 List 默认的 aria-label，读屏按候选内容朗读
      expect(getOptions()[0].getAttribute('aria-label')).toBeNull();
    });

    it('默认 Input 受控时，组合输入的值跟随组合文本并在结束后保留', async () => {
      const onChange = vi.fn();
      const Harness = () => {
        const [value, setValue] = React.useState('');
        return (
          <AutoComplete
            value={value}
            onChange={(v) => {
              onChange(v);
              setValue(v as string);
            }}
            options={cities}
          />
        );
      };
      const { container } = render(<Harness />);
      const input = getInput(container);
      await focus(input);

      fireEvent.compositionStart(input);
      type(input, 'n');
      expect(input.value).toBe('n');
      type(input, 'ni');
      expect(input.value).toBe('ni');
      fireEvent.compositionEnd(input);

      expect(input.value).toBe('ni');
      expect(onChange.mock.calls.map((c) => c[0])).toEqual(['n', 'ni']);
    });
  });
});
