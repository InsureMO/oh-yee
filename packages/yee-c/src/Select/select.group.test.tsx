// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Option } from './interface';
import Select from './select';

// act 需要（仓库无全局 vitest setup，逐文件声明）
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

// jsdom has no ResizeObserver; Trigger uses it for popup align.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

afterEach(() => {
  cleanup();
});

const apple = { label: 'Apple', value: 'apple' };
const banana = { label: 'Banana', value: 'banana' };
const carrot = { label: 'Carrot', value: 'carrot' };
const potato = { label: 'Potato', value: 'potato' };
const groupedOptions = [
  { label: 'Fruits', options: [apple, banana] },
  { label: 'Vegetables', options: [carrot, potato] },
];

const renderSelect = (props: Record<string, unknown> = {}) =>
  render(<Select options={groupedOptions} {...props} />);

const openPopup = (container: HTMLElement) => {
  const content = container.querySelector(
    '.yee-selector-content',
  ) as HTMLElement;
  fireEvent.click(content);
};

// 弹层关闭后 Trigger 保留 DOM，是否展示看外层 trigger 的 hidden 类
const getPopup = () =>
  document.querySelector('.yee-select-popup') as HTMLElement | null;
const isOpen = () => {
  const popup = getPopup();
  return (
    !!popup &&
    !popup.closest('.yee-trigger')!.classList.contains('yee-trigger-hidden')
  );
};
const getHeaders = () =>
  Array.from(
    document.querySelectorAll('.yee-select-option-group'),
  ) as HTMLElement[];
const getOptionEls = () =>
  Array.from(
    document.querySelectorAll('.yee-select-popup [role="option"]'),
  ) as HTMLElement[];
const getFocused = () =>
  document.querySelector('.yee-select-option-focused') as HTMLElement | null;
const getInput = (container: HTMLElement) =>
  container.querySelector('input') as HTMLInputElement;

describe('Select 分组', () => {
  it('渲染分组标题与选项，保持声明顺序', () => {
    const { container } = renderSelect();
    openPopup(container);
    expect(isOpen()).toBe(true);
    const rows = Array.from(
      getPopup()!.querySelectorAll('.yee-select-option-group, [role="option"]'),
    ).map((el) => el.textContent);
    expect(rows).toEqual([
      'Fruits',
      'Apple',
      'Banana',
      'Vegetables',
      'Carrot',
      'Potato',
    ]);
  });

  it('点击子选项选中，onChange 返回叶子 option', () => {
    const onChange = vi.fn();
    const { container } = renderSelect({ onChange });
    openPopup(container);
    const bananaEl = getOptionEls().find((o) => o.textContent === 'Banana')!;
    fireEvent.click(bananaEl);
    expect(onChange).toHaveBeenCalledWith(
      'banana',
      expect.objectContaining({ label: 'Banana', value: 'banana' }),
    );
  });

  it('分组内的 defaultValue 正确回填选择框', () => {
    const { container } = renderSelect({ defaultValue: 'carrot' });
    expect(container.textContent).toContain('Carrot');
  });

  it('搜索过滤子选项，子选项全被滤掉的分组隐藏标题', () => {
    const { container } = renderSelect({ defaultValue: 'carrot' });
    openPopup(container);
    fireEvent.input(getInput(container), { target: { value: 'car' } });
    expect(getHeaders().map((h) => h.textContent)).toEqual(['Vegetables']);
    expect(getOptionEls().map((o) => o.textContent)).toEqual(['Carrot']);
  });

  it('键盘上下导航跳过分组标题（跨组连续移动）', () => {
    const { container } = renderSelect();
    openPopup(container);
    const input = getInput(container);
    expect(getFocused()?.textContent).toBe('Apple');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(getFocused()?.textContent).toBe('Banana');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(getFocused()?.textContent).toBe('Carrot');
  });

  it('IME 组合中的 Enter 不触发选中，组合结束后正常选中', () => {
    const onChange = vi.fn();
    const { container } = renderSelect({ onChange });
    openPopup(container);
    const input = getInput(container);
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('自定义 onFilter 收到拍平叶子，按对象引用恢复分组', () => {
    const opts = [
      { label: 'Fruits', options: [apple, banana] },
      { label: 'Vegetables', options: [carrot, potato] },
    ];
    const onFilter = vi.fn((_v: string, options: Array<Option>) =>
      options.filter((o) => o.value !== 'banana'),
    );
    const { container } = render(
      <Select options={opts} onFilter={onFilter} />,
    );
    openPopup(container);
    fireEvent.input(getInput(container), { target: { value: 'x' } });
    expect(onFilter).toHaveBeenCalledWith(
      'x',
      [apple, banana, carrot, potato],
    );
    expect(getHeaders().map((h) => h.textContent)).toEqual([
      'Fruits',
      'Vegetables',
    ]);
    expect(getOptionEls().map((o) => o.textContent)).toEqual([
      'Apple',
      'Carrot',
      'Potato',
    ]);
  });

  it('空分组不渲染标题', () => {
    const opts = [
      { label: 'Empty', options: [] },
      { label: 'Solo', value: 'solo' },
    ];
    const { container } = render(<Select options={opts} />);
    openPopup(container);
    expect(getHeaders().length).toBe(0);
    expect(getOptionEls().map((o) => o.textContent)).toEqual(['Solo']);
  });

  it('虚拟滚动模式下分组标题正常渲染', () => {
    const { container } = renderSelect({ virtual: true });
    openPopup(container);
    act(() => {
      // 触发 ResizeObserver 回调，让虚拟窗口测量生效
      window.dispatchEvent(new Event('resize'));
    });
    expect(getHeaders().length).toBeGreaterThan(0);
    expect(getHeaders()[0].textContent).toBe('Fruits');
  });

  it('多列布局（非虚拟）选项完整渲染（回归：分块只用于虚拟模式）', () => {
    const opts = [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b' },
      { label: 'C', value: 'c' },
      { label: 'D', value: 'd' },
      { label: 'E', value: 'e' },
    ];
    const { container } = render(<Select options={opts} columns={3} />);
    openPopup(container);
    expect(getOptionEls().map((o) => o.textContent)).toEqual([
      'A',
      'B',
      'C',
      'D',
      'E',
    ]);
  });

  it('多列布局 + 分组：组头与组内选项按序渲染', () => {
    const opts = [
      { label: 'Fruits', options: [apple, banana] },
      { label: 'Solo', value: 'solo' },
    ];
    const { container } = render(<Select options={opts} columns={2} />);
    openPopup(container);
    const rows = Array.from(
      getPopup()!.querySelectorAll(
        '.yee-select-option-group, [role="option"]',
      ),
    ).map((el) => el.textContent);
    expect(rows).toEqual(['Fruits', 'Apple', 'Banana', 'Solo']);
  });

  it('虚拟多列 + 分组：分组行与网格行按序渲染', () => {
    const opts = [
      { label: 'Fruits', options: [apple, banana] },
      { label: 'Solo', value: 'solo' },
    ];
    const { container } = render(<Select options={opts} columns={2} virtual />);
    openPopup(container);
    const rows = Array.from(
      getPopup()!.querySelectorAll(
        '.yee-select-option-group, [role="option"]',
      ),
    ).map((el) => el.textContent);
    // jsdom 视口高度为 0，overscan=4 覆盖全部 3 个布局行
    expect(rows).toEqual(['Fruits', 'Apple', 'Banana', 'Solo']);
  });
});
