// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// act 需要（仓库无全局 vitest setup，逐文件声明）
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

import Field from '../Form/Field';
import FieldContext from '../Form/FieldContext';
import FormContext from '../Form/FormContext';
import { FormStore } from '../Form/form-store';
import InputNumber from './input-number';

const getInput = (container: HTMLElement) =>
  container.querySelector('input') as HTMLInputElement;
const getHandler = (container: HTMLElement, type: 'up' | 'down') =>
  container.querySelector(`.yee-input-number-handler-${type}`) as HTMLElement;

const tick = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
// 组件逻辑依赖真实的 focus / blur 事件，不能用 fireEvent.focusIn
const focus = async (input: HTMLElement) => {
  await act(async () => {
    input.focus();
    await tick();
  });
};
const blur = async (input: HTMLElement) => {
  await act(async () => {
    input.blur();
    await tick();
  });
};
const type = (input: HTMLInputElement, value: string) =>
  fireEvent.change(input, { target: { value } });
const key = (
  input: HTMLInputElement,
  k: string,
  init: KeyboardEventInit = {},
) => fireEvent.keyDown(input, { key: k, ...init });

/** 受控用法：外部可通过 setValue 改值，组件提交的值经 onChange 回写到 state */
const renderControlled = (
  initial: number | null = null,
  props: Record<string, unknown> = {},
) => {
  const onChange = vi.fn();
  const expose: {
    setValue?: (v: number | null) => void;
    render?: () => React.JSX.Element;
  } = {};
  const Harness = () => {
    const [value, setValue] = React.useState<number | null>(initial);
    expose.setValue = setValue;
    return (
      <InputNumber
        value={value}
        onChange={(v) => {
          onChange(v);
          setValue(v);
        }}
        {...props}
      />
    );
  };
  expose.render = () => <Harness />;
  const view = render(<Harness />);
  return {
    ...view,
    onChange,
    input: () => getInput(view.container),
    setValue: (v: number | null) =>
      act(async () => {
        expose.setValue?.(v);
        await tick();
      }),
    rerenderSameValue: () =>
      act(async () => {
        view.rerender(expose.render?.());
        await tick();
      }),
  };
};

afterEach(cleanup);

describe('InputNumber', () => {
  describe('步进', () => {
    it('空值点击 ▼ / ▲ 从 0 开始步进', async () => {
      const onChange = vi.fn();
      const { container } = render(<InputNumber onChange={onChange} />);
      const input = getInput(container);
      await focus(input);

      fireEvent.click(getHandler(container, 'up'));
      expect(input.value).toBe('1');
      expect(onChange).toHaveBeenLastCalledWith(1);

      fireEvent.click(getHandler(container, 'down'));
      fireEvent.click(getHandler(container, 'down'));
      expect(input.value).toBe('-1');
      expect(onChange).toHaveBeenLastCalledWith(-1);
    });

    it('空值按 ↑ / ↓ 步进', async () => {
      const { container } = render(<InputNumber />);
      const input = getInput(container);
      await focus(input);

      key(input, 'ArrowUp');
      expect(input.value).toBe('1');
      key(input, 'ArrowUp');
      expect(input.value).toBe('2');
      key(input, 'ArrowDown');
      expect(input.value).toBe('1');
    });

    it('从非数值字符串步进没有效果', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <InputNumber value="All" onChange={onChange} />,
      );
      const input = getInput(container);
      await focus(input);

      fireEvent.click(getHandler(container, 'up'));
      key(input, 'ArrowDown');
      expect(input.value).toBe('All');
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('显示与值同步', () => {
    it('受控值回到之前提交过的值时，显示跟着刷新', async () => {
      const r = renderControlled();
      await focus(r.input());
      type(r.input(), '5');
      await blur(r.input());
      expect(r.input().value).toBe('5');

      await r.setValue(10);
      expect(r.input().value).toBe('10');
      await r.setValue(5);
      expect(r.input().value).toBe('5');
    });

    it('聚焦期间外部值变化会同步显示（如 AutoComplete 选中回填）', async () => {
      const r = renderControlled(3);
      await focus(r.input());
      await r.setValue(8);
      expect(r.input().value).toBe('8');
    });

    it('输入到一半时外部值变化会覆盖正在输入的文本', async () => {
      const r = renderControlled();
      await focus(r.input());
      type(r.input(), '1.');
      await r.setValue(10);
      expect(r.input().value).toBe('10');
    });

    it('值没有变化的重新渲染不会打断输入', async () => {
      const r = renderControlled(1);
      await focus(r.input());
      type(r.input(), '1.');
      await r.rerenderSameValue();
      expect(r.input().value).toBe('1.');
    });

    it('回车提交后按 precision 显示', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <InputNumber precision={2} onChange={onChange} />,
      );
      const input = getInput(container);
      await focus(input);

      type(input, '1.234');
      key(input, 'Enter');
      expect(input.value).toBe('1.23');
      expect(onChange).toHaveBeenLastCalledWith(1.23);
    });
  });

  describe('提交', () => {
    it('无法解析的文本失焦后清空并提交 null', async () => {
      const onChange = vi.fn();
      const { container } = render(<InputNumber onChange={onChange} />);
      const input = getInput(container);
      await focus(input);

      type(input, 'ni');
      await blur(input);
      expect(input.value).toBe('');
      expect(onChange).toHaveBeenLastCalledWith(null);
    });

    it('无法解析的文本回车后清空并提交 null', async () => {
      const onChange = vi.fn();
      const { container } = render(<InputNumber onChange={onChange} />);
      const input = getInput(container);
      await focus(input);

      type(input, 'abc');
      key(input, 'Enter');
      expect(input.value).toBe('');
      expect(onChange).toHaveBeenLastCalledWith(null);
    });

    it('输入的文本恰好是 null 字样时，失焦后同样清空', async () => {
      const onChange = vi.fn();
      const { container } = render(<InputNumber onChange={onChange} />);
      const input = getInput(container);
      await focus(input);

      type(input, 'null');
      await blur(input);
      expect(input.value).toBe('');
      expect(onChange).toHaveBeenLastCalledWith(null);
    });

    it('非数值字符串未被编辑时，失焦保持原值', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <InputNumber value="All" onChange={onChange} />,
      );
      const input = getInput(container);
      expect(input.value).toBe('All');

      await focus(input);
      await blur(input);
      expect(input.value).toBe('All');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('非数值字符串被编辑后，按数值解析提交', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <InputNumber value="All" onChange={onChange} />,
      );
      const input = getInput(container);
      await focus(input);

      type(input, '5');
      key(input, 'Enter');
      expect(input.value).toBe('5');
      expect(onChange).toHaveBeenLastCalledWith(5);
    });

    it('非数值字符串被清空后，失焦提交 null', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <InputNumber value="All" onChange={onChange} />,
      );
      const input = getInput(container);
      await focus(input);

      type(input, '');
      await blur(input);
      expect(input.value).toBe('');
      expect(onChange).toHaveBeenLastCalledWith(null);
    });

    it('值为空字符串时，空输入框失焦同样提交 null（与 null 一致）', async () => {
      // Form 默认只在 onChange 时校验，空框失焦时的必填提示依赖这次 onChange(null)
      const run = async (initial: string | null) => {
        const onChange = vi.fn();
        const Harness = () => {
          // 初始值可能是表单里的 ''，提交回来的则是 number | null
          const [value, setValue] = React.useState<string | number | null>(
            initial,
          );
          return (
            <InputNumber
              value={value}
              onChange={(v) => {
                onChange(v);
                setValue(v);
              }}
            />
          );
        };
        const { container } = render(<Harness />);
        const input = getInput(container);
        await focus(input);
        await blur(input);
        const result = {
          display: input.value,
          calls: onChange.mock.calls.map((c) => c[0]),
        };
        cleanup();
        return result;
      };

      expect(await run('')).toEqual({ display: '', calls: [null] });
      expect(await run(null)).toEqual({ display: '', calls: [null] });
    });
  });

  describe('与 Form 配合', () => {
    it('值为空字符串的必填数字框，失焦后会触发必填校验', async () => {
      const formStore = new FormStore();
      // 测试环境没有 LocaleProvider，必填文案默认为空串，手动指定
      formStore.setDefaultValidateMessage('该字段必填');
      const store = formStore.getForm();
      store.setFieldsValue({ rate: '' });
      const { container } = render(
        <FormContext.Provider value={{ prefixCls: 'yee-form' } as const}>
          <FieldContext.Provider value={store}>
            <Field name="rate" label="费率" required>
              <InputNumber />
            </Field>
          </FieldContext.Provider>
        </FormContext.Provider>,
      );
      const input = getInput(container);
      await focus(input);
      await blur(input);

      expect(store.getFieldValue('rate')).toBeNull();
      expect(
        container.querySelector('.yee-form-item-additional-error'),
      ).not.toBeNull();
    });
  });

  describe('IME', () => {
    it('组合期间的 Enter 和方向键不提交、不步进', async () => {
      const onChange = vi.fn();
      const { container } = render(
        <InputNumber defaultValue={1} onChange={onChange} />,
      );
      const input = getInput(container);
      await focus(input);

      key(input, 'Enter', { isComposing: true });
      key(input, 'ArrowUp', { isComposing: true });
      expect(input.value).toBe('1');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('组合结束后显示文本与输入框终值一致', async () => {
      const onChange = vi.fn();
      const { container } = render(<InputNumber onChange={onChange} />);
      const input = getInput(container);
      await focus(input);

      fireEvent.compositionStart(input);
      type(input, 'ni');
      fireEvent.compositionEnd(input);
      expect(input.value).toBe('ni');

      await blur(input);
      expect(input.value).toBe('');
      expect(onChange).toHaveBeenLastCalledWith(null);
    });
  });
});
