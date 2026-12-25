/**
 * Identifying information harvested from a picked DOM element.
 *
 * Used as the input to {@link ElementInspectorProps.promptTemplate} and
 * {@link ElementInspectorProps.onCopy}. Every field except `element` is optional:
 * source coordinates are only available in dev builds with JSX source info,
 * and component names are only resolvable for React-rendered trees.
 */
export interface ElementInfo {
  /**
   * The DOM element that was picked (snapped to the nearest `data-testid`
   * boundary).
   */
  element: HTMLElement;
  /**
   * Name of the React component that owns the picked region, when resolvable.
   */
  componentName?: string;
  /**
   * Source file of the region's markup. Only present in dev builds. The form
   * depends on how the source was resolved:
   *   - **Compile-time injection** (preferred, via the shipped
   *     `elementInspectorSourceLocationPlugin` Vite plugin): the absolute path
   *     with the matching original {@link lineNumber} and {@link columnNumber}.
   *   - React ≤18 (`_debugSource`): absolute on-disk path.
   *   - React 19+ (`_debugStack` parse): server-relative URL (`/src/x.tsx`),
   *     absolute only when {@link ElementInspectorProps.projectRoot} is supplied.
   */
  fileName?: string;
  /**
   * Source line number (1-based) corresponding to {@link fileName}.
   */
  lineNumber?: number;
  /**
   * Source column number (1-based) corresponding to {@link fileName}. Only
   * populated with compile-time injection (the `data-inspector-column`
   * dataset path); fallback sources don't carry it.
   */
  columnNumber?: number;
  /**
   * Value of the nearest `data-testid` ancestor, when present.
   */
  testId?: string;
  /**
   * CSS selector snippet for the region (e.g. `[data-testid="user-table"]`).
   */
  selector?: string;
}

/**
 * A single entry in the inspector's right-click context menu.
 */
export interface InspectorMenuItem {
  /**
   * Stable key (React reconciliation).
   */
  key: string;
  /**
   * Item label.
   */
  label?: React.ReactNode;
  /**
   * Leading icon.
   */
  icon?: React.ReactNode;
  /**
   * Disable the item.
   */
  disabled?: boolean;
  /**
   * Render as a destructive (red) item.
   */
  danger?: boolean;
  /**
   * Fired on click with the picked element's info.
   */
  onSelect?: (info: ElementInfo) => void;
  /**
   * Render a non-interactive divider instead of an item.
   */
  type?: 'item' | 'divider';
}

export interface ElementInspectorProps {
  /**
   * Content rendered underneath the picker. The picker only attaches a
   * floating toggle and an overlay; it never wraps or clones children.
   */
  children?: React.ReactNode;
  /**
   * Controlled active state. When omitted the component is uncontrolled via
   * {@link defaultActive}.
   */
  active?: boolean;
  /**
   * Initial active state (uncontrolled).
   * @default false
   */
  defaultActive?: boolean;
  /**
   * Called whenever the active state changes.
   */
  onActiveChange?: (active: boolean) => void;
  /**
   * Keyboard shortcut to toggle picking, e.g. `'Alt+E'` or `'Ctrl+Shift+P'`.
   * Set to `null` or `''` to disable the shortcut. Modifier-less shortcuts are
   * ignored while typing in inputs.
   * @default 'Alt+E'
   */
  shortcut?: string | null;
  /**
   * Custom prompt builder. Receives the harvested {@link ElementInfo} and
   * returns the text to copy. Defaults to a concise "modify this region"
   * template optimized for codebase-aware AI assistants.
   */
  promptTemplate?: (info: ElementInfo) => string;
  /**
   * Fired when the popover's Copy button is clicked. When provided, the default
   * clipboard write is skipped — the consumer fully owns the output.
   */
  onCopy?: (info: ElementInfo, prompt: string) => void;
  /**
   * Text shown on the Copy button after a successful copy.
   * @default 'Copied'
   */
  copiedText?: string;
  /**
   * Enable the right-click context menu during picking. When enabled,
   * right-clicking a region while picking shows a menu of dev actions (jump to
   * source, copy selectors, …). Has no effect while picking is inactive.
   * @default false
   */
  contextMenu?: boolean;
  /**
   * Custom context-menu items. Receives the picked element's info and returns
   * the items to render. Omit to use the built-in defaults (`defaultMenuItems`).
   */
  menuItems?: (info: ElementInfo) => InspectorMenuItem[];
  /**
   * Override the "Jump to source" action used by the default menu items.
   * Defaults to {@link openInVSCode} (`vscode://file/<path>:<line>`). For a
   * Vite setup prefer {@link openInViteDevServer} — the running dev server
   * launches whichever editor it is configured for and accepts
   * project-root-relative paths directly. Also available: `openInCursor` /
   * `openInJetBrains`, or `false` to drop the item entirely.
   */
  editorOpener?: ((info: ElementInfo) => void) | false;
  /**
   * Absolute filesystem root of the consuming app, e.g.
   * `/Users/me/projects/my-app`. Only relevant for the React 19 fallback path
   * (when the app has no compile-time source injection): React 19 stores
   * source info as a debug stack whose frames only carry the dev-server URL
   * (`/src/x.tsx`), so we re-join it with `projectRoot` to recover an absolute
   * path. With compile-time injection (preferred), source coordinates are
   * already accurate and this prop is unnecessary.
   */
  projectRoot?: string;
  /**
   * Color theme for the floating toggle and highlight.
   * @default 'light'
   */
  theme?: 'light' | 'dark';
  /**
   * Class name applied to the floating toggle button.
   */
  className?: string;
  /**
   * Style applied to the floating toggle button.
   * **/
  style?: React.CSSProperties;
  /**
   * Custom prefix class name.
   * @default 'yee-element-inspector'
   */
  prefixCls?: string;
}
