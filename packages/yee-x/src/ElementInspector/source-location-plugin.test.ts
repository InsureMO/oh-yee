import { describe, expect, it } from 'vitest';
import { elementInspectorSourceLocationPlugin } from './source-location-plugin';

const REAL_RUNTIME = 'react/jsx-dev-runtime';
const VIRTUAL_SHIM_ID = '\0yee-element-inspector/jsx-dev-runtime-shim';

describe('elementInspectorSourceLocationPlugin', () => {
  it('is a serve-only, pre-enforced plugin', () => {
    const plugin = elementInspectorSourceLocationPlugin();
    expect(plugin.name).toBe('yee:element-inspector-source-location');
    expect(plugin.apply).toBe('serve');
    expect(plugin.enforce).toBe('pre');
  });

  it('redirects bare runtime imports from app modules to the shim', () => {
    const plugin = elementInspectorSourceLocationPlugin();
    expect(plugin.resolveId(REAL_RUNTIME, '/app/src/Page.tsx')).toBe(
      VIRTUAL_SHIM_ID,
    );
    expect(plugin.resolveId(VIRTUAL_SHIM_ID, '/app/src/Page.tsx')).toBe(
      VIRTUAL_SHIM_ID,
    );
  });

  it('lets the shim import the real runtime (loop breaker)', () => {
    const plugin = elementInspectorSourceLocationPlugin();
    expect(plugin.resolveId(REAL_RUNTIME, VIRTUAL_SHIM_ID)).toBeNull();
  });

  it('loads a shim that stamps source coords as data attributes', () => {
    const plugin = elementInspectorSourceLocationPlugin();
    const shim = plugin.load(VIRTUAL_SHIM_ID) as string;
    expect(shim).toContain("from 'react/jsx-dev-runtime'");
    expect(shim).toContain("props['data-inspector-path'] = source.fileName");
    expect(shim).toContain("props['data-inspector-line'] = source.lineNumber");
    expect(shim).toContain(
      "props['data-inspector-column'] = source.columnNumber",
    );
    // host tags only — component props must not be polluted
    expect(shim).toContain("typeof type === 'string'");
  });

  it('serializes string excludes as substring tests', () => {
    const plugin = elementInspectorSourceLocationPlugin({
      exclude: ['/oh-yee/packages/'],
    });
    const shim = plugin.load(VIRTUAL_SHIM_ID) as string;
    expect(shim).toContain('excludedPaths = ["/oh-yee/packages/"]');
    expect(shim).toContain('path.includes(entry)');
  });

  it('serializes RegExp excludes with source and flags', () => {
    const plugin = elementInspectorSourceLocationPlugin({
      exclude: [/\/(yee-c|yee-tools)\//g],
    });
    const shim = plugin.load(VIRTUAL_SHIM_ID) as string;
    expect(shim).toContain('new RegExp("\\\\/(yee-c|yee-tools)\\\\/", "g")');
    expect(shim).toContain('entry.test(path)');
  });

  it('defaults to an empty exclude list', () => {
    const plugin = elementInspectorSourceLocationPlugin();
    const shim = plugin.load(VIRTUAL_SHIM_ID) as string;
    expect(shim).toContain('excludedPaths = []');
  });
});
