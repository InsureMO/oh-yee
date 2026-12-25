/**
 * Vite dev plugin that makes React 19 elements carry their ORIGINAL source
 * coordinates as DOM attributes (`data-inspector-path/line/column`) — the
 * ElementInspector's most accurate source tier.
 *
 * How it works: Vite's oxc JSX transform (vite 7/8 + @vitejs/plugin-react 6+)
 * already embeds original `fileName/lineNumber/columnNumber` into every
 * `jsxDEV()` call's `__source` argument, but React 19 ignores that argument.
 * This plugin redirects `react/jsx-dev-runtime` to a virtual shim whose
 * `jsxDEV` wrapper copies the `__source` values into `data-inspector-*`
 * props before delegating, so React renders them as ordinary DOM attributes.
 *
 * Zero drift: the coordinates are computed by the JSX transform from the
 * original file, not from the transformed output. The stamped paths are
 * absolute (the transform embeds the module's absolute path), so editor
 * openers (`vscode://file/…`) work without `projectRoot`.
 *
 * Usage (vite.config.ts):
 * ```ts
 * import react from '@vitejs/plugin-react';
 * import { elementInspectorSourceLocationPlugin } from '@rainbow-oh/yee-x/element-inspector-source-location-plugin';
 *
 * export default {
 *   plugins: [
 *     react(),
 *     elementInspectorSourceLocationPlugin(),
 *     // e.g. when library packages are aliased to workspace source and you
 *     // want picks there to redirect to your nearest stamped wrapper:
 *     // elementInspectorSourceLocationPlugin({ exclude: ['/oh-yee/packages/'] }),
 *   ],
 * };
 * ```
 */

export interface ElementInspectorSourcePluginOptions {
  /**
   * Skip stamping for elements whose source path matches any entry (strings
   * are substring tests against the absolute path, RegExp use `.test()`).
   * Unstamped elements fall back to the nearest stamped DOM ancestor.
   */
  exclude?: Array<string | RegExp>;
}

interface VitePluginLike {
  name: string;
  apply: 'serve';
  enforce: 'pre';
  resolveId: (
    source: string,
    importer?: string,
  ) => string | null | undefined | false | void;
  load: (id: string) => string | null | undefined | false | void;
}

const VIRTUAL_SHIM_ID = '\0yee-element-inspector/jsx-dev-runtime-shim';
const REAL_RUNTIME_SPEC = 'react/jsx-dev-runtime';

function serializeExcludeMatcher(
  exclude: Array<string | RegExp> | undefined,
): string {
  const entries = (exclude ?? [])
    .map((entry) =>
      typeof entry === 'string'
        ? JSON.stringify(entry)
        : `new RegExp(${JSON.stringify(entry.source)}, ${JSON.stringify(entry.flags)})`,
    )
    .join(', ');
  return `const excludedPaths = [${entries}];
const isExcludedPath = (path) => excludedPaths.some((entry) => typeof entry === 'string' ? path.includes(entry) : entry.test(path));`;
}

function buildShimModule(matcherCode: string): string {
  // Explicit named re-exports: `export *` cannot statically enumerate the
  // runtime's CJS interop under rolldown-vite ("does not provide an export
  // named 'Fragment'"). react/jsx-dev-runtime exports exactly these two.
  return `import * as reactJsxDevRuntime from 'react/jsx-dev-runtime';

export const Fragment = reactJsxDevRuntime.Fragment;
const originalJsxDEV = reactJsxDevRuntime.jsxDEV;
${matcherCode}

// Copy the transform-embedded original source coordinates into data-* props
// so React renders them as DOM attributes (React 19 itself ignores __source).
export function jsxDEV(type, props, key, isStaticChildren, source, self) {
  if (
    typeof type === 'string' &&
    props &&
    typeof props === 'object' &&
    source &&
    typeof source.fileName === 'string' &&
    props['data-inspector-path'] === undefined &&
    !isExcludedPath(source.fileName)
  ) {
    props['data-inspector-path'] = source.fileName;
    props['data-inspector-line'] = source.lineNumber;
    props['data-inspector-column'] = source.columnNumber;
  }
  return originalJsxDEV(type, props, key, isStaticChildren, source, self);
}
`;
}

/**
 * Create the Vite plugin. Dev-server only (`apply: 'serve'`) — production
 * builds never load it, so nothing is stamped and no wrapper is in the graph.
 */
export function elementInspectorSourceLocationPlugin(
  options: ElementInspectorSourcePluginOptions = {},
): VitePluginLike {
  const matcherCode = serializeExcludeMatcher(options.exclude);
  return {
    name: 'yee:element-inspector-source-location',
    apply: 'serve',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === VIRTUAL_SHIM_ID) {
        return VIRTUAL_SHIM_ID;
      }
      // Redirect the bare dev runtime to the stamping shim. The shim's own
      // import of the real runtime must pass through (loop breaker).
      if (source === REAL_RUNTIME_SPEC && importer !== VIRTUAL_SHIM_ID) {
        return VIRTUAL_SHIM_ID;
      }
      return null;
    },
    load(id) {
      if (id === VIRTUAL_SHIM_ID) {
        return buildShimModule(matcherCode);
      }
      return null;
    },
  };
}
