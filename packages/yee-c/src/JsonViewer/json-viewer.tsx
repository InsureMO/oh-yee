import clsx from 'clsx';
import { ChevronDown, ChevronRight } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { InternalJsonViewer, JsonValue, LineInfo } from './interface';
import './style/index.less';

const isObj = (
  value: unknown,
): value is Record<string, unknown> | unknown[] => {
  return typeof value === 'object' && value !== null;
};

const isEmptyNode = (value: unknown): boolean => {
  if (!isObj(value)) return false;
  return Array.isArray(value)
    ? value.length === 0
    : Object.keys(value).length === 0;
};

const getType = (value: unknown): string => {
  return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
};

const getValue = (value: unknown, type: string): React.ReactNode => {
  switch (type) {
    case 'string':
      return `"${value}"`;
    default:
      return String(value);
  }
};

const DEPTH_CYCLE = 5;
const PATH_SEP = '\u0000';

/**
 * Assign static (fully-expanded) line numbers to every node, keyed by node
 * path. Numbers stay stable regardless of collapse state — a collapsed
 * container just stops rendering its inner and close lines, like a code
 * editor's folding.
 */
const buildLineMap = (data: JsonValue): Map<string, LineInfo> => {
  const map = new Map<string, LineInfo>();
  let cursor = 0;
  const walk = (node: JsonValue, path: string): void => {
    cursor += 1;
    const start = cursor;
    if (isObj(node)) {
      const entries: Array<[string, JsonValue]> = Array.isArray(node)
        ? node.map((item, i) => [String(i), item])
        : Object.entries(node);
      if (entries.length > 0) {
        entries.forEach(([key, child]) => {
          walk(child, `${path}${PATH_SEP}${key}`);
        });
        cursor += 1;
        map.set(path, { start, end: cursor });
        return;
      }
    }
    map.set(path, { start, end: start });
  };
  walk(data, '');
  return map;
};

const JsonViewer = (props: InternalJsonViewer) => {
  const {
    prefixCls = 'yee-json',
    data,
    name = null,
    depth = 0,
    latest = true,
    colors,
    defaultCollapsed = false,
    expandDepth,
    showLineNumbers = false,
    jsonPath = '',
    lineMap: lineMapProp,
    ...rest
  } = props;

  const [collapsed, setCollapsed] = useState(
    () =>
      !isEmptyNode(data) &&
      (defaultCollapsed ||
        (expandDepth !== undefined && depth >= expandDepth)),
  );

  // The root computes the map once; recursive children receive it.
  const isRoot = jsonPath === '';
  const ownLineMap = useMemo(
    () => (showLineNumbers && isRoot ? buildLineMap(data) : undefined),
    [showLineNumbers, isRoot, data],
  );
  const lineMap = lineMapProp ?? ownLineMap;
  const lineInfo = lineMap?.get(jsonPath);

  const toggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    setCollapsed((s) => !s);
  };

  const handleToggleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      setCollapsed((s) => !s);
    }
  };

  // Scalar colors come from theme tokens via CSS classes; the `colors`
  // prop overrides inline. Depth-cycled bracket colors reference depth
  // tokens so every theme can supply its own cycle.
  const keyStyle = colors?.key
    ? ({ color: colors.key } as React.CSSProperties)
    : undefined;
  const scalarStyle = (type: string): React.CSSProperties | undefined => {
    const c = (
      colors as Record<string, string | string[] | undefined> | undefined
    )?.[type];
    return typeof c === 'string' ? { color: c } : undefined;
  };
  const bracketStyle = (kind: 'object' | 'array'): React.CSSProperties => {
    const cycle = colors?.[kind];
    if (cycle && cycle.length > 0) {
      return { color: cycle[depth % cycle.length] };
    }
    return { color: `var(--yee-json-${kind}-color-${depth % DEPTH_CYCLE})` };
  };

  const renderValue = (value: unknown) => {
    const type = getType(value);
    const node = (
      <span
        className={`${prefixCls}-value ${prefixCls}-${type}`}
        style={scalarStyle(type)}
      >
        {getValue(value, type)}
      </span>
    );

    if (!latest) {
      return (
        <>
          {node}
          <span className={`${prefixCls}-comma`}> ,</span>
        </>
      );
    }
    return node;
  };

  const renderLeftBracket = (value: unknown) => {
    if (!isObj(value)) {
      return null;
    }
    if (Array.isArray(value)) {
      return (
        <span
          className={`${prefixCls}-bracket ${prefixCls}-bracket-leaf`}
          style={bracketStyle('array')}
        >
          {'['}
        </span>
      );
    }
    return (
      <span
        className={`${prefixCls}-brace ${prefixCls}-brace-leaf`}
        style={bracketStyle('object')}
      >
        {'{'}
      </span>
    );
  };

  // Gutter: line number + expand/collapse arrow, absolutely positioned
  // against the root view so they stay flush-left while the tree indents.
  const renderGutter = (
    info: LineInfo | undefined,
    collapsible: boolean,
  ): React.ReactNode => {
    if (!showLineNumbers || !info) return null;
    return (
      <>
        <span className={`${prefixCls}-lineno`} aria-hidden="true">
          {info.start}
        </span>
        {collapsible && (
          <span
            className={`${prefixCls}-arrow`}
            role="button"
            tabIndex={0}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'expand' : 'collapse'}
            onClick={toggle}
            onKeyDown={handleToggleKeyDown}
          >
            {collapsed ? (
              <ChevronRight size={12} strokeWidth={2} />
            ) : (
              <ChevronDown size={12} strokeWidth={2} />
            )}
          </span>
        )}
      </>
    );
  };

  const renderCloseGutter = (info: LineInfo | undefined) => {
    // Empty containers occupy a single line (start === end): the close
    // gutter would duplicate the open line number on the same row.
    if (!showLineNumbers || !info || info.end === info.start) return null;
    return (
      <span className={`${prefixCls}-lineno`} aria-hidden="true">
        {info.end}
      </span>
    );
  };

  const renderObject = (obj: JsonValue[] | Record<string, JsonValue>) => {
    const isEmpty = isEmptyNode(obj);

    // Empty containers cannot collapse; the interactive toggle only
    // appears on containers with content.
    const toggleProps: React.HTMLAttributes<HTMLSpanElement> = isEmpty
      ? {}
      : {
          role: 'button',
          tabIndex: 0,
          'aria-expanded': !collapsed,
          onClick: toggle,
          onKeyDown: handleToggleKeyDown,
        };

    if (Array.isArray(obj)) {
      const bracketColor = bracketStyle('array');
      return (
        <div
          className={clsx(`${prefixCls}-array`, {
            [`${prefixCls}-array-collapsed`]: collapsed,
          })}
        >
          {renderGutter(lineInfo, !isEmpty)}
          {name ? (
            <span
              className={`${prefixCls}-key`}
              style={keyStyle}
              {...toggleProps}
            >
              {name}:{renderLeftBracket(data)}
            </span>
          ) : (
            <span
              className={`${prefixCls}-bracket`}
              style={bracketColor}
              {...toggleProps}
            >
              {'['}
            </span>
          )}
          {collapsed && (
            <span
              className={`${prefixCls}-collapsed`}
              aria-hidden="true"
              onClick={toggle}
            >
              ...
            </span>
          )}
          {!collapsed && (
            <div className={`${prefixCls}-items`}>
              {obj.map((item, index) => (
                <div key={index} className={`${prefixCls}-item`}>
                  <JsonViewer
                    data={item}
                    depth={depth + 1}
                    latest={index >= obj.length - 1}
                    colors={colors}
                    expandDepth={expandDepth}
                    showLineNumbers={showLineNumbers}
                    jsonPath={`${jsonPath}${PATH_SEP}${index}`}
                    lineMap={lineMap}
                    prefixCls={prefixCls}
                  />
                </div>
              ))}
            </div>
          )}
          <span className={`${prefixCls}-bracket`} style={bracketColor}>
            {!collapsed && renderCloseGutter(lineInfo)}
            {']'}
            {!latest && <span className={`${prefixCls}-comma`}> ,</span>}
          </span>
        </div>
      );
    }

    const keys = Object.keys(obj);
    const braceColor = bracketStyle('object');
    return (
      <div
        className={clsx(`${prefixCls}-object`, {
          [`${prefixCls}-object-collapsed`]: collapsed,
        })}
      >
        {renderGutter(lineInfo, !isEmpty)}
        {name ? (
          <span
            className={`${prefixCls}-key`}
            style={keyStyle}
            {...toggleProps}
          >
            {name}:{renderLeftBracket(data)}
          </span>
        ) : (
          <span
            className={`${prefixCls}-brace`}
            style={braceColor}
            {...toggleProps}
          >
            {'{'}
          </span>
        )}
        {collapsed && (
          <span
            className={`${prefixCls}-collapsed`}
            aria-hidden="true"
            onClick={toggle}
          >
            ...
          </span>
        )}
        {!collapsed && (
          <div className={`${prefixCls}-properties`}>
            {keys.map((key, index) => (
              <div
                key={key}
                className={`${prefixCls}-property`}
                style={{ display: isObj(obj[key]) ? 'block' : undefined }}
              >
                <JsonViewer
                  data={obj[key]}
                  name={key}
                  depth={depth + 1}
                  latest={index >= keys.length - 1}
                  colors={colors}
                  expandDepth={expandDepth}
                  showLineNumbers={showLineNumbers}
                  jsonPath={`${jsonPath}${PATH_SEP}${key}`}
                  lineMap={lineMap}
                  prefixCls={prefixCls}
                />
              </div>
            ))}
          </div>
        )}
        <span className={`${prefixCls}-brace`} style={braceColor}>
          {!collapsed && renderCloseGutter(lineInfo)}
          {'}'}
          {!latest && <span className={`${prefixCls}-comma`}> ,</span>}
        </span>
      </div>
    );
  };

  if (!isObj(data)) {
    const info = lineMap?.get(jsonPath);
    // A primitive root has no -view wrapper to anchor the gutter, so the
    // row positions relative to itself.
    return (
      <div
        className={clsx(`${prefixCls}-property`, {
          [`${prefixCls}-has-gutter`]: showLineNumbers && isRoot,
        })}
      >
        {showLineNumbers && info && (
          <span className={`${prefixCls}-lineno`} aria-hidden="true">
            {info.start}
          </span>
        )}
        {name && (
          <span className={`${prefixCls}-key`} style={keyStyle}>
            {name}
            {':'}
          </span>
        )}
        {renderValue(data)}
      </div>
    );
  }

  // Only the root instance renders the -view wrapper: it carries user
  // className/style and is the positioning anchor for the line-number
  // gutter. Nested -view elements would re-anchor the gutter and make the
  // numbers zigzag with the tree indentation.
  const tree = renderObject(data);
  if (!isRoot) {
    return tree;
  }
  return (
    <div
      {...rest}
      className={clsx(`${prefixCls}-view`, {
        [`${prefixCls}-view-lines`]: showLineNumbers,
      })}
    >
      <div className={`${prefixCls}-collapsible`}>{tree}</div>
    </div>
  );
};

export default JsonViewer;
