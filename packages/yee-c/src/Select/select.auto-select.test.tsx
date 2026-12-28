// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Select from './select';

// act 需要（仓库无全局 vitest setup，逐文件声明）
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  cleanup();
});

const ONLY = [{ label: 'Only', value: 'only' }];
const MANY = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
];

const getSelectionItem = (container: HTMLElement) =>
  container.querySelector('.yee-selector-selection-item') as HTMLElement;
const getClear = (container: HTMLElement) =>
  container.querySelector('[aria-label="clear"]') as HTMLElement;

describe('Select autoSelectSingle', () => {
  it('options 只有一个时自动选中并触发 onChange', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select autoSelectSingle options={ONLY} onChange={onChange} />,
    );
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(
      'only',
      expect.objectContaining({ value: 'only', label: 'Only' }),
    );
    expect(getSelectionItem(container)?.textContent).toBe('Only');
  });

  it('options 多于一个时不自动选中', () => {
    const onChange = vi.fn();
    render(<Select autoSelectSingle options={MANY} onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('未开启时不自动选中', () => {
    const onChange = vi.fn();
    render(<Select options={ONLY} onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('有 defaultValue 时不覆盖', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select
        autoSelectSingle
        defaultValue="preset"
        options={ONLY}
        onChange={onChange}
      />,
    );
    expect(onChange).not.toHaveBeenCalled();
    // 预设值不在 options 中，按孤儿值显示
    expect(getSelectionItem(container)?.textContent).toBe('preset');
  });

  it('受控 value 已有值时不覆盖', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select
        autoSelectSingle
        value="controlled"
        options={ONLY}
        onChange={onChange}
      />,
    );
    expect(onChange).not.toHaveBeenCalled();
    expect(getSelectionItem(container)?.textContent).toBe('controlled');
  });

  it('唯一选项为 disabled 时不自动选中', () => {
    const onChange = vi.fn();
    render(
      <Select
        autoSelectSingle
        options={[{ label: 'Locked', value: 'locked', disabled: true }]}
        onChange={onChange}
      />,
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it('options 异步从空变为一个时自动选中', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <Select autoSelectSingle options={[]} onChange={onChange} />,
    );
    expect(onChange).not.toHaveBeenCalled();
    rerender(<Select autoSelectSingle options={ONLY} onChange={onChange} />);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(getSelectionItem(container)?.textContent).toBe('Only');
  });

  it('multiple 模式不自动选中', () => {
    const onChange = vi.fn();
    render(
      <Select
        autoSelectSingle
        mode="multiple"
        options={ONLY}
        onChange={onChange}
      />,
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it('清空后重新自动选中', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select autoSelectSingle allowClear options={ONLY} onChange={onChange} />,
    );
    expect(onChange).toHaveBeenCalledTimes(1);
    // 清空：第 2 次 onChange（清空），随后自动选中回填：第 3 次
    fireEvent.click(getClear(container));
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange).toHaveBeenNthCalledWith(2, '', undefined);
    expect(getSelectionItem(container)?.textContent).toBe('Only');
  });

  it('受控模式父组件不响应 onChange 时不会重复触发', () => {
    const onChange = vi.fn();
    const ui = (
      <Select autoSelectSingle value="" options={ONLY} onChange={onChange} />
    );
    const { rerender } = render(ui);
    rerender(ui);
    rerender(ui);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
