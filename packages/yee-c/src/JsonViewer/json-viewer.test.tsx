// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import JsonViewer from './json-viewer';

afterEach(() => {
  cleanup();
});

const data = {
  name: 'John',
  age: 30,
  active: false,
  spouse: null,
  nickname: undefined,
  address: { city: 'NYC', zip: '10001' },
  hobbies: ['reading', 'coding'],
};

const getRoot = (container: HTMLElement) =>
  container.querySelector('.yee-json-view') as HTMLElement;
const getToggle = (container: HTMLElement) =>
  getRoot(container).querySelector('[role="button"]') as HTMLElement;
const getChildren = (container: HTMLElement) =>
  getRoot(container).querySelector('.yee-json-properties');

describe('JsonViewer', () => {
  it('按类型渲染标量值并挂对应类名', () => {
    const { container } = render(<JsonViewer data={data} />);
    expect(container.querySelector('.yee-json-string')?.textContent).toBe(
      '"John"',
    );
    expect(container.querySelector('.yee-json-number')?.textContent).toBe('30');
    expect(container.querySelector('.yee-json-boolean')?.textContent).toBe(
      'false',
    );
    expect(container.querySelector('.yee-json-null')?.textContent).toBe('null');
    expect(container.querySelector('.yee-json-undefined')?.textContent).toBe(
      'undefined',
    );
  });

  it('渲染嵌套对象与数组的 key', () => {
    const { container } = render(<JsonViewer data={data} />);
    const keys = Array.from(container.querySelectorAll('.yee-json-key')).map(
      (el) => el.textContent ?? '',
    );
    // 命名容器的 key 文本带起始括号，如 "address:{"
    expect(keys.some((k) => k.startsWith('address:'))).toBe(true);
    expect(keys.some((k) => k.startsWith('hobbies:'))).toBe(true);
    expect(container.querySelector('.yee-json-properties')).toBeTruthy();
    expect(container.querySelector('.yee-json-items')).toBeTruthy();
  });

  it('点击折叠：子节点卸载、显示省略号、aria-expanded 切换', () => {
    const { container } = render(<JsonViewer data={data} />);
    const toggle = getToggle(container);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(getChildren(container)).toBeTruthy();

    fireEvent.click(toggle);
    expect(getChildren(container)).toBeNull();
    expect(container.querySelector('.yee-json-collapsed')).toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle);
    expect(getChildren(container)).toBeTruthy();
  });

  it('键盘 Enter 与 Space 可折叠/展开', () => {
    const { container } = render(<JsonViewer data={data} />);
    const toggle = getToggle(container);

    fireEvent.keyDown(toggle, { key: 'Enter' });
    expect(getChildren(container)).toBeNull();
    fireEvent.keyDown(toggle, { key: ' ' });
    expect(getChildren(container)).toBeTruthy();
    // 其它按键不触发
    fireEvent.keyDown(toggle, { key: 'a' });
    expect(getChildren(container)).toBeTruthy();
  });

  it('defaultCollapsed 初始折叠根节点', () => {
    const { container } = render(<JsonViewer data={data} defaultCollapsed />);
    expect(getChildren(container)).toBeNull();
    expect(container.querySelector('.yee-json-collapsed')).toBeTruthy();
    expect(getToggle(container).getAttribute('aria-expanded')).toBe('false');
  });

  it('expandDepth 超过深度的节点初始折叠', () => {
    const { container } = render(<JsonViewer data={data} expandDepth={1} />);
    // 根（depth 0）展开
    expect(getChildren(container)).toBeTruthy();
    // depth 1 的容器（address/hobbies）折叠，子内容未渲染
    const collapsedToggles = Array.from(
      container.querySelectorAll('[role="button"][aria-expanded="false"]'),
    );
    expect(collapsedToggles.length).toBeGreaterThan(0);
    expect(container.querySelector('.yee-json-items')).toBeNull();
  });

  it('colors prop 内联覆盖标量颜色，默认走主题类', () => {
    const { container, rerender } = render(
      <JsonViewer data={data} colors={{ string: '#ff0000' }} />,
    );
    const stringEl = container.querySelector(
      '.yee-json-string',
    ) as HTMLElement;
    expect(stringEl.style.color).toBe('rgb(255, 0, 0)');
    // 未覆盖的类型不写内联色
    const numberEl = container.querySelector('.yee-json-number') as HTMLElement;
    expect(numberEl.style.color).toBe('');

    rerender(<JsonViewer data={data} />);
    expect(
      (container.querySelector('.yee-json-string') as HTMLElement).style.color,
    ).toBe('');
  });

  it('空对象/空数组不可折叠', () => {
    const { container } = render(<JsonViewer data={{ empty: {}, list: [] }} />);
    // 仅根节点可折叠
    expect(container.querySelectorAll('[role="button"]').length).toBe(1);
    expect(container.querySelector('.yee-json-collapsed')).toBeNull();
  });

  it('行号外壳：静态行号 + 可折叠节点箭头', () => {
    const { container } = render(<JsonViewer data={data} showLineNumbers />);
    const numbers = Array.from(
      container.querySelectorAll('.yee-json-lineno'),
    ).map((el) => el.textContent);
    // 完全展开共 15 行：1 {, 2-6 标量, 7 address {, 8-9 子项, 10 },
    // 11 hobbies [, 12-13 子项, 14 ], 15 }
    expect(numbers).toHaveLength(15);
    expect(numbers[0]).toBe('1');
    expect(numbers).toContain('7');
    expect(numbers).toContain('10');
    expect(numbers).toContain('11');
    expect(numbers).toContain('15');
    // 根、address、hobbies 三个可折叠节点各一个箭头
    const arrows = container.querySelectorAll('.yee-json-arrow');
    expect(arrows).toHaveLength(3);
  });

  it('折叠后行号保持静态编号不变', () => {
    const { container } = render(<JsonViewer data={data} showLineNumbers />);
    // 折叠 address（第 2 个箭头）：8/9/10 三行消失
    const arrows = container.querySelectorAll('.yee-json-arrow');
    fireEvent.click(arrows[1]);
    const numbers = Array.from(
      container.querySelectorAll('.yee-json-lineno'),
    ).map((el) => el.textContent);
    expect(numbers).toHaveLength(12);
    // 后续兄弟节点的编号保持全展开时的静态值
    expect(numbers).toContain('11');
    expect(numbers).toContain('15');
  });

  it('箭头点击切换折叠并更新 aria-expanded', () => {
    const { container } = render(<JsonViewer data={data} showLineNumbers />);
    const arrow = container.querySelector(
      '.yee-json-arrow',
    ) as HTMLElement;
    expect(arrow.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(arrow);
    expect(arrow.getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelector('.yee-json-properties')).toBeNull();
    fireEvent.keyDown(arrow, { key: 'Enter' });
    expect(arrow.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('.yee-json-properties')).toBeTruthy();
  });

  it('空容器 + 行号：每个行号只渲染一次，不与闭合行号重叠', () => {
    const { container } = render(
      <JsonViewer data={{ empty: {}, list: [] }} showLineNumbers />,
    );
    const numbers = Array.from(
      container.querySelectorAll('.yee-json-lineno'),
    ).map((el) => el.textContent);
    // 1 {, 2 {}, 3 [], 4 }
    expect(numbers).toEqual(['1', '2', '3', '4']);
    // 数字集合无重复（空容器 open/close 同行不重复渲染行号）
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(container.querySelectorAll('.yee-json-arrow')).toHaveLength(1);
  });

  it('原始值根节点 + 行号：渲染单行行号并挂 gutter 定位类', () => {
    const { container } = render(<JsonViewer data="text" showLineNumbers />);
    expect(container.querySelectorAll('.yee-json-lineno')).toHaveLength(1);
    expect(container.querySelector('.yee-json-lineno')?.textContent).toBe('1');
    expect(container.querySelector('.yee-json-has-gutter')).toBeTruthy();
  });

  it('defaultCollapsed + 行号：折叠根只渲染起始行', () => {
    const { container } = render(
      <JsonViewer data={data} showLineNumbers defaultCollapsed />,
    );
    const numbers = Array.from(
      container.querySelectorAll('.yee-json-lineno'),
    ).map((el) => el.textContent);
    expect(numbers).toEqual(['1']);
    expect(container.querySelectorAll('.yee-json-arrow')).toHaveLength(1);
    expect(
      container.querySelector('.yee-json-arrow')?.getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('expandDepth 不会折叠空容器（无意义的 ... 不出现）', () => {
    const { container } = render(
      <JsonViewer data={{ empty: {}, list: [] }} expandDepth={0} />,
    );
    // expandDepth=0 先折叠根，展开后空子容器应保持展开
    fireEvent.click(container.querySelector('[role="button"]') as HTMLElement);
    expect(container.querySelector('.yee-json-collapsed')).toBeNull();
    expect(container.textContent).toContain('{}');
    expect(container.textContent).toContain('[]');
  });
});
