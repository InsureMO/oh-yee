// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
];

const getPopup = () =>
  document.querySelector('.yee-select-popup') as HTMLElement | null;
const isOpen = () => {
  const popup = getPopup();
  return (
    !!popup &&
    !popup.closest('.yee-trigger')!.classList.contains('yee-trigger-hidden')
  );
};
const getInput = (container: HTMLElement) =>
  container.querySelector('input') as HTMLInputElement;

describe('Select 单选键盘行为', () => {
  it('关闭状态下 Enter 打开下拉框', () => {
    const { container } = render(<Select options={options} />);
    expect(isOpen()).toBe(false);
    fireEvent.keyDown(getInput(container), { key: 'Enter' });
    expect(isOpen()).toBe(true);
  });

  it('打开状态下 Enter 选中后下拉框关闭（容器 Enter 不应重新打开）', () => {
    const onChange = vi.fn();
    const { container } = render(<Select options={options} onChange={onChange} />);
    // 点开下拉框
    const content = container.querySelector(
      '.yee-selector-content',
    ) as HTMLElement;
    fireEvent.click(content);
    expect(isOpen()).toBe(true);

    // 焦点在输入框上，Enter 选中当前聚焦项
    fireEvent.keyDown(getInput(container), { key: 'Enter' });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });

  it('aria-expanded 跟随弹层开关状态', () => {
    const { container } = render(<Select options={options} />);
    const selectorRoot = container.querySelector('.yee-selector') as HTMLElement;
    expect(selectorRoot.getAttribute('aria-expanded')).toBe('false');
    const content = container.querySelector(
      '.yee-selector-content',
    ) as HTMLElement;
    fireEvent.click(content);
    expect(selectorRoot.getAttribute('aria-expanded')).toBe('true');
  });
});
