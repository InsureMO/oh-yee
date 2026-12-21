// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import ConfigProvider from '../Config-Provider';
import { LocaleProvider } from '../locale';
import Empty from './empty';

afterEach(() => {
  cleanup();
});

const getRoot = (container: HTMLElement) =>
  container.querySelector('.yee-empty') as HTMLElement;

describe('Empty', () => {
  it('默认渲染内置插画和 locale 默认文案', () => {
    const { container } = render(<Empty />);
    expect(
      container.querySelector('.yee-empty-image svg[data-icon="empty-simple"]'),
    ).toBeTruthy();
    const desc = container.querySelector(
      '.yee-empty-description',
    ) as HTMLElement;
    expect(desc.textContent).toBe('No Data');
  });

  it('自定义 description 覆盖默认文案', () => {
    const { container } = render(<Empty description="暂无订单" />);
    const desc = container.querySelector(
      '.yee-empty-description',
    ) as HTMLElement;
    expect(desc.textContent).toBe('暂无订单');
  });

  it('image={null} 隐藏插画', () => {
    const { container } = render(<Empty image={null} />);
    expect(container.querySelector('.yee-empty-image')).toBeNull();
    expect(container.querySelector('.yee-empty-description')).toBeTruthy();
  });

  it('description={null} 隐藏文案', () => {
    const { container } = render(<Empty description={null} />);
    expect(container.querySelector('.yee-empty-description')).toBeNull();
  });

  it('自定义 image 节点渲染在 image 容器内', () => {
    const { container } = render(
      <Empty image={<span data-testid="custom-img" />} />,
    );
    expect(
      container.querySelector('.yee-empty-image [data-testid="custom-img"]'),
    ).toBeTruthy();
    expect(container.querySelector('svg[data-icon="empty-simple"]')).toBeNull();
  });

  it('children 渲染在 footer 区', () => {
    const { container } = render(
      <Empty>
        <button type="button">新建</button>
      </Empty>,
    );
    const footer = container.querySelector('.yee-empty-footer') as HTMLElement;
    expect(footer).toBeTruthy();
    expect(footer.querySelector('button')?.textContent).toBe('新建');
  });

  it('data-* 属性透传到根元素', () => {
    const { container } = render(<Empty data-testid="my-empty" />);
    expect(getRoot(container).getAttribute('data-testid')).toBe('my-empty');
  });

  it('自定义 className 与 prefixCls', () => {
    const { container } = render(
      <Empty prefixCls="my-empty" className="extra" />,
    );
    const root = container.querySelector('.my-empty') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.classList.contains('extra')).toBe(true);
    expect(container.querySelector('.my-empty-description')).toBeTruthy();
  });
});

describe('Empty 与 Provider 集成', () => {
  const getDesc = (container: HTMLElement) =>
    container.querySelector('.yee-empty-description') as HTMLElement;

  it('LocaleProvider 切到 zh_CN 内置包后默认文案为「暂无数据」', () => {
    const { container } = render(
      <LocaleProvider defaultLocale={{ locale: 'zh_CN' }}>
        <Empty />
      </LocaleProvider>,
    );
    expect(getDesc(container).textContent).toBe('暂无数据');
  });

  it('ConfigProvider empty 配置提供默认 image 与 description', () => {
    const { container } = render(
      <ConfigProvider
        value={{ empty: { image: null, description: '全局空态' } }}
      >
        <Empty />
      </ConfigProvider>,
    );
    expect(container.querySelector('.yee-empty-image')).toBeNull();
    expect(getDesc(container).textContent).toBe('全局空态');
  });

  it('显式 props 优先于 ConfigProvider 配置', () => {
    const { container } = render(
      <ConfigProvider value={{ empty: { description: 'ctx' } }}>
        <Empty description="prop" />
      </ConfigProvider>,
    );
    expect(getDesc(container).textContent).toBe('prop');
  });

  it('显式 description={undefined} 时回退到 ConfigProvider 配置', () => {
    const { container } = render(
      <ConfigProvider value={{ empty: { description: 'ctx' } }}>
        <Empty description={undefined} />
      </ConfigProvider>,
    );
    expect(getDesc(container).textContent).toBe('ctx');
  });
});
