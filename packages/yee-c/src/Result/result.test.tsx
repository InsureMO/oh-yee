// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import ConfigProvider from '../Config-Provider';
import type { ResultStatus } from './interface';
import Result from './result';

afterEach(() => {
  cleanup();
});

const ALL_STATUSES: ResultStatus[] = [
  'success',
  'error',
  'info',
  'warning',
  '404',
  '403',
  '500',
];

const getRoot = (container: HTMLElement) =>
  container.querySelector('.yee-result') as HTMLElement;
const getIcon = (container: HTMLElement) =>
  container.querySelector('.yee-result-icon') as HTMLElement;
const getDesc = (container: HTMLElement, cls: string) =>
  container.querySelector(`.yee-result-${cls}`) as HTMLElement;

describe('Result', () => {
  it('默认 status=info 渲染内置圆形图标', () => {
    const { container } = render(<Result />);
    expect(container.querySelector('.yee-result-icon-info')).toBeTruthy();
    expect(getIcon(container).querySelector('svg')).toBeTruthy();
  });

  it.each(ALL_STATUSES)('status=%s 渲染对应图标类', (status) => {
    const { container } = render(<Result status={status} />);
    expect(container.querySelector(`.yee-result-icon-${status}`)).toBeTruthy();
  });

  it('页面码状态渲染数字而非 SVG', () => {
    const { container } = render(<Result status="404" />);
    const code = container.querySelector('.yee-result-code') as HTMLElement;
    expect(code.textContent).toBe('404');
    expect(getIcon(container).querySelector('svg')).toBeNull();
  });

  it.each(['success', 'error', 'info', 'warning'] as ResultStatus[])(
    'status=%s 渲染 SVG 而非数字',
    (status) => {
      const { container } = render(<Result status={status} />);
      expect(getIcon(container).querySelector('svg')).toBeTruthy();
      expect(container.querySelector('.yee-result-code')).toBeNull();
    },
  );

  it('自定义 icon 替换内置图标', () => {
    const { container } = render(
      <Result icon={<span data-testid="custom" />} />,
    );
    expect(
      container.querySelector('.yee-result-icon [data-testid="custom"]'),
    ).toBeTruthy();
    expect(getIcon(container).querySelector('svg')).toBeNull();
  });

  it('icon={null} 隐藏图标区', () => {
    const { container } = render(<Result icon={null} title="T" />);
    expect(container.querySelector('.yee-result-icon')).toBeNull();
    expect(getDesc(container, 'title').textContent).toBe('T');
  });

  it('title/subTitle 渲染在对应区域', () => {
    const { container } = render(<Result title="标题" subTitle="副标题" />);
    expect(getDesc(container, 'title').textContent).toBe('标题');
    expect(getDesc(container, 'subtitle').textContent).toBe('副标题');
  });

  it('extra 渲染操作区', () => {
    const { container } = render(
      <Result extra={<button type="button">重试</button>} />,
    );
    expect(
      getDesc(container, 'extra').querySelector('button')?.textContent,
    ).toBe('重试');
  });

  it('children 渲染在 content 区', () => {
    const { container } = render(<Result>详情内容</Result>);
    expect(getDesc(container, 'content').textContent).toBe('详情内容');
  });

  it('data-* 属性透传到根元素', () => {
    const { container } = render(<Result data-testid="my-result" />);
    expect(getRoot(container).getAttribute('data-testid')).toBe('my-result');
  });

  it('自定义 className 与 prefixCls', () => {
    const { container } = render(
      <Result prefixCls="my-result" className="extra" />,
    );
    const root = container.querySelector('.my-result') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.classList.contains('extra')).toBe(true);
    expect(container.querySelector('.my-result-icon')).toBeTruthy();
  });
});

describe('Result 与 ConfigProvider 集成', () => {
  it('ConfigProvider result 配置提供默认 status', () => {
    const { container } = render(
      <ConfigProvider value={{ result: { status: 'warning' } }}>
        <Result />
      </ConfigProvider>,
    );
    expect(container.querySelector('.yee-result-icon-warning')).toBeTruthy();
  });

  it('icon={null} 压过 ConfigProvider 的 status 配置', () => {
    const { container } = render(
      <ConfigProvider value={{ result: { status: 'success' } }}>
        <Result icon={null} title="T" />
      </ConfigProvider>,
    );
    expect(container.querySelector('.yee-result-icon')).toBeNull();
    expect(getDesc(container, 'title').textContent).toBe('T');
  });

  it('自定义 icon 优先于 ConfigProvider 的 status 与 icon 配置', () => {
    const { container } = render(
      <ConfigProvider
        value={{
          result: {
            status: 'error',
            icon: <span data-testid="ctx-icon" />,
          },
        }}
      >
        <Result icon={<span data-testid="prop-icon" />} />
      </ConfigProvider>,
    );
    expect(
      container.querySelector('.yee-result-icon [data-testid="prop-icon"]'),
    ).toBeTruthy();
    expect(container.querySelector('[data-testid="ctx-icon"]')).toBeNull();
  });

  it('显式 props 优先于 ConfigProvider 配置', () => {
    const { container } = render(
      <ConfigProvider value={{ result: { title: 'ctx' } }}>
        <Result title="prop" />
      </ConfigProvider>,
    );
    expect(getDesc(container, 'title').textContent).toBe('prop');
  });
});
