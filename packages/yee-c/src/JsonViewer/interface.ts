import type { DataAttributeProps } from '../utils/types';

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface JsonViewerProps extends DataAttributeProps {
  /**
   * Custom prefix class name
   * */
  prefixCls?: string;
  /**
   * Display data
   * */
  data: JsonValue;
  /**
   * Custom class name
   */
  className?: string;
  /**
   * Custom style
   */
  style?: React.CSSProperties;
  /**
   * Render a code-editor-style gutter on the left: static line numbers
   * (numbered as if fully expanded, so they stay stable while collapsing)
   * plus an expand/collapse arrow next to the start line of every
   * collapsible node.
   * @default false
   */
  showLineNumbers?: boolean;
  /**
   * Collapse the root node initially. Child nodes stay unrendered until
   * the root is expanded.
   * @default false
   */
  defaultCollapsed?: boolean;
  /**
   * Expand nodes up to this depth (0-based); nodes at or beyond it start
   * collapsed. Leave undefined to expand everything.
   */
  expandDepth?: number;
  /**
   * Custom colors. Scalar keys override the theme tokens; `object` and
   * `array` accept up to five colors that cycle by depth.
   */
  colors?: {
    key?: string;
    array?: Array<string>;
    object?: Array<string>;
    string?: string;
    number?: string;
    boolean?: string;
    null?: string;
    undefined?: string;
  };
}

/** Static line range of a node: start line and close-bracket line (1-based). */
export interface LineInfo {
  start: number;
  end: number;
}

export interface InternalJsonViewer extends JsonViewerProps {
  /**
   * Current depth level
   */
  depth?: number;
  /**
   * Key of the current level
   */
  name?: string;
  /**
   * Whether it is the last item
   */
  latest?: boolean;
  /**
   * Internal path of the current node (used to look up its line info)
   */
  jsonPath?: string;
  /**
   * Precomputed line map shared by the whole tree (root computes, children
   * receive)
   */
  lineMap?: Map<string, LineInfo>;
}
