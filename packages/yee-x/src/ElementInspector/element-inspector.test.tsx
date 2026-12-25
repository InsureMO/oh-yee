import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildTestSelector,
  defaultMenuItems,
  openInViteDevServer,
} from './actions';
import ElementInspector from './element-inspector';
import { findTestidBoundary, harvest } from './fiber';
import type { ElementInfo } from './interface';
import { buildDefaultPrompt, copyToClipboard } from './prompt';

const makeInfo = (overrides: Partial<ElementInfo> = {}): ElementInfo => ({
  element: document.createElement('div'),
  ...overrides,
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('findTestidBoundary', () => {
  it('walks up to the nearest data-testid ancestor', () => {
    const outer = document.createElement('div');
    outer.setAttribute('data-testid', 'wrapper');
    const inner = document.createElement('span');
    const leaf = document.createElement('button');
    inner.appendChild(leaf);
    outer.appendChild(inner);
    expect(findTestidBoundary(leaf)).toBe(outer);
    expect(findTestidBoundary(outer)).toBe(outer);
  });

  it('falls back to the element itself when no ancestor carries a testid', () => {
    const el = document.createElement('div');
    expect(findTestidBoundary(el)).toBe(el);
  });
});

describe('harvest', () => {
  it('prefers the data-inspector-* dataset and builds a testid selector', () => {
    const el = document.createElement('div');
    el.setAttribute('data-testid', 'user-table');
    el.setAttribute('data-inspector-path', 'src/App.tsx');
    el.setAttribute('data-inspector-line', '10');
    el.setAttribute('data-inspector-column', '3');
    const info = harvest(el);
    expect(info.testId).toBe('user-table');
    expect(info.selector).toBe('[data-testid="user-table"]');
    expect(info.fileName).toBe('src/App.tsx');
    expect(info.lineNumber).toBe(10);
    expect(info.columnNumber).toBe(3);
  });

  it('falls back to the nearest stamped ancestor for injected coordinates', () => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-inspector-path', '/Users/me/app/src/Page.tsx');
    wrapper.setAttribute('data-inspector-line', '42');
    wrapper.setAttribute('data-inspector-column', '9');
    const libraryButton = document.createElement('button');
    const icon = document.createElement('span');
    libraryButton.appendChild(icon);
    wrapper.appendChild(libraryButton);
    const info = harvest(libraryButton);
    expect(info.fileName).toBe('/Users/me/app/src/Page.tsx');
    expect(info.lineNumber).toBe(42);
    expect(info.columnNumber).toBe(9);
    // selector still describes the picked boundary (tag-name fallback)
    expect(info.selector).toBe('button');
  });

  it('prefers the element own dataset over an ancestor stamped one', () => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-inspector-path', '/app/src/Page.tsx');
    wrapper.setAttribute('data-inspector-line', '1');
    const el = document.createElement('span');
    el.setAttribute('data-inspector-path', '/app/src/Other.tsx');
    el.setAttribute('data-inspector-line', '99');
    wrapper.appendChild(el);
    const info = harvest(el);
    expect(info.fileName).toBe('/app/src/Other.tsx');
    expect(info.lineNumber).toBe(99);
  });

  it('degrades gracefully on a detached element without fibers or dataset', () => {
    const el = document.createElement('section');
    el.id = 'hero';
    const info = harvest(el);
    expect(info.componentName).toBeUndefined();
    expect(info.fileName).toBeUndefined();
    expect(info.lineNumber).toBeUndefined();
    expect(info.selector).toBe('#hero');
  });

  it('falls back to the tag name selector without testid or id', () => {
    expect(harvest(document.createElement('p')).selector).toBe('p');
  });

  it('ignores dev-server bundle artifacts in React 19 _debugStack frames', () => {
    const el = document.createElement('div');
    (el as unknown as Record<string, unknown>)['__reactFiber$test'] = {
      _debugStack:
        'at Demo (http://localhost:8001/oh-yee/yee-x/umi.js:78189:12345)\n' +
        'at render (http://localhost:3000/static/js/bundle.js:99:1)\n' +
        'at Chunk (http://localhost:3000/_next/static/chunks/main-app.js:7:1)',
    };
    const info = harvest(el);
    expect(info.fileName).toBeUndefined();
    expect(info.lineNumber).toBeUndefined();
  });

  it('parses real source frames from _debugStack and joins projectRoot', () => {
    const el = document.createElement('div');
    (el as unknown as Record<string, unknown>)['__reactFiber$test'] = {
      _debugStack:
        'at Foo (http://localhost:5173/node_modules/.vite/deps/react.js:1:1)\n' +
        'at Bar (http://localhost:5173/src/App.tsx:10:5)',
    };
    const info = harvest(el, { projectRoot: '/Users/me/app' });
    expect(info.fileName).toBe('/Users/me/app/src/App.tsx');
    expect(info.lineNumber).toBe(10);
  });
});

describe('defaultMenuItems', () => {
  it('builds jump-to-source, a divider and the copy group', () => {
    const items = defaultMenuItems(
      makeInfo({
        fileName: 'src/App.tsx',
        lineNumber: 10,
        selector: '[data-testid="x"]',
        testId: 'x',
      }),
    );
    expect(items.map((item) => item.key)).toEqual([
      'jump-to-source',
      'divider-copy',
      'copy-location',
      'copy-selector',
      'copy-test-selector',
    ]);
    expect(items[0].label).toBe('Jump to source');
  });

  it('drops jump-to-source when editorOpener is false', () => {
    const items = defaultMenuItems(
      makeInfo({ fileName: 'src/App.tsx', lineNumber: 3, selector: 'div' }),
      { editorOpener: false },
    );
    expect(items.map((item) => item.key)).not.toContain('jump-to-source');
    expect(items.filter((item) => item.type === 'divider')).toHaveLength(1);
  });

  it('omits the copy group entirely when nothing is copyable (no orphan divider)', () => {
    expect(defaultMenuItems(makeInfo(), { editorOpener: false })).toEqual([]);
  });
});

describe('buildTestSelector', () => {
  it('renders a Testing-Library-style selector when a testid exists', () => {
    expect(buildTestSelector(makeInfo({ testId: 'user-table' }))).toBe(
      "getByTestId('user-table')",
    );
    expect(buildTestSelector(makeInfo())).toBeUndefined();
  });
});

describe('openInViteDevServer', () => {
  it('hits the /__open-in-editor middleware with an encoded relative path', () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    openInViteDevServer(
      makeInfo({ fileName: 'src/App.tsx', lineNumber: 10 }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      `/__open-in-editor?file=${encodeURIComponent('src/App.tsx:10')}`,
    );
  });

  it('does nothing without a harvested file name', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    openInViteDevServer(makeInfo());
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('prompt helpers', () => {
  it('buildDefaultPrompt lists location and selector, then an open What-I-want section', () => {
    const prompt = buildDefaultPrompt(
      makeInfo({
        fileName: 'src/App.tsx',
        lineNumber: 12,
        selector: '[data-testid="x"]',
      }),
    );
    expect(prompt).toContain('Modify this region:');
    expect(prompt).toContain('- Location: src/App.tsx:12');
    expect(prompt).toContain('- Selector: [data-testid="x"]');
    expect(prompt.trimEnd().endsWith('What I want:')).toBe(true);
  });

  it('copyToClipboard resolves true on success and false on rejection', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
    await expect(copyToClipboard('text')).resolves.toBe(true);

    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error('denied')),
      },
    });
    await expect(copyToClipboard('text')).resolves.toBe(false);
  });
});

describe('ElementInspector component', () => {
  const renderInspector = (props = {}) =>
    render(
      <ElementInspector contextMenu {...props}>
        <div data-testid="region-a" />
        <div data-testid="region-b" />
        <input data-testid="field" />
      </ElementInspector>,
    );

  const activate = () =>
    fireEvent.keyDown(window, { key: 'e', altKey: true, code: 'KeyE' });

  it('toggles via the Alt+E shortcut', () => {
    const { getByTestId } = renderInspector();
    const toggle = getByTestId('element-inspector-toggle');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    activate();
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    activate();
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('falls back to event.code for macOS dead keys (Option+E reports ´)', () => {
    const { getByTestId } = renderInspector();
    const toggle = getByTestId('element-inspector-toggle');
    fireEvent.keyDown(window, { key: '´', altKey: true, code: 'KeyE' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('ignores a modifier-less shortcut while typing in an input', () => {
    const { getByTestId } = renderInspector({ shortcut: 'e' });
    const toggle = getByTestId('element-inspector-toggle');
    fireEvent.keyDown(getByTestId('field'), { key: 'e' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.keyDown(getByTestId('region-a'), { key: 'e' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('clicking a region while active opens the popover with the built prompt', () => {
    renderInspector();
    activate();
    fireEvent.click(screen.getByTestId('region-a'));
    const popover = screen.getByTestId('element-inspector-popover');
    expect(popover).toHaveTextContent('Modify this region:');
    expect(popover).toHaveTextContent('[data-testid="region-a"]');
  });

  it('right-click while active opens the default context menu without jump-to-source', () => {
    renderInspector();
    activate();
    fireEvent.contextMenu(screen.getByTestId('region-a'));
    const menu = screen.getByTestId('element-inspector-menu');
    expect(menu).toHaveTextContent('Copy selector');
    expect(menu).not.toHaveTextContent('Jump to source');
  });

  it('Escape steps back: menu, then popover, then deactivates', () => {
    const { getByTestId } = renderInspector();
    const toggle = getByTestId('element-inspector-toggle');
    activate();
    fireEvent.click(getByTestId('region-a'));
    fireEvent.contextMenu(getByTestId('region-b'));
    expect(screen.getByTestId('element-inspector-menu')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByTestId('element-inspector-menu'),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('element-inspector-popover')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByTestId('element-inspector-popover'),
    ).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('deactivating dismisses the popover', () => {
    const { getByTestId } = renderInspector();
    activate();
    fireEvent.click(getByTestId('region-a'));
    expect(screen.getByTestId('element-inspector-popover')).toBeInTheDocument();
    fireEvent.click(getByTestId('element-inspector-toggle'));
    expect(
      screen.queryByTestId('element-inspector-popover'),
    ).not.toBeInTheDocument();
  });

  it('a previous pick auto-close does not dismiss a newly picked popover', async () => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
    const { getByTestId } = renderInspector();
    activate();

    fireEvent.click(getByTestId('region-a'));
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    // Flush the clipboard promise so the auto-close timer is scheduled.
    await act(async () => {});

    fireEvent.click(getByTestId('region-b'));
    expect(screen.getByTestId('element-inspector-popover')).toHaveTextContent(
      '[data-testid="region-b"]',
    );

    // region-a's stale auto-close fires here; it must not close region-b.
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByTestId('element-inspector-popover')).toHaveTextContent(
      '[data-testid="region-b"]',
    );
  });
});
