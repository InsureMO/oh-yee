import clsx from 'clsx';
import React, {
  createContext,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import useVirtualList from '../hooks/useVirtualList';
import { useLocale } from '../locale';
import type { OptionsContextValue, OptionsProps } from './interface';
import Group from './group';
import Option from './option';
import { flattenOptions, OptionRow, RenderRow } from './utils';

export const OptionsCtx = createContext<OptionsContextValue>(
  {} as OptionsContextValue,
);

/** Multi-column layout: one row holding up to `columns` option cells. */
interface GridRow {
  type: 'grid-row';
  items: Array<OptionRow>;
  key: string;
}

type LayoutRow = RenderRow | GridRow;

const Options = forwardRef<HTMLDivElement, OptionsProps>(
  (props, ref: React.Ref<HTMLDivElement>) => {
    const { locale } = useLocale();
    const { select } = locale;

    const {
      prefixCls,
      options,
      popupClassName,
      popupStyle,
      selectedKeys,
      focusedKey,
      dataTestId,
      multiple,
      virtual,
      itemHeight = 32,
      listHeight = 200,
      virtualApiRef,
      columns = 1,
      looseMatch = false,
      onSelect,
      ...rest
    } = props;

    const multiColumn = columns > 1;

    const rootRef = useRef<HTMLDivElement | null>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);

    const { rows: flatRows, leaves } = useMemo(
      () => flattenOptions(options),
      [options],
    );

    // Unified row model for the virtual layouts: group headers are standalone
    // full-width rows; in multi-column virtual mode option rows are chunked
    // into grid rows of `columns` cells. Non-virtual multi-column renders
    // flat rows as direct grid items (headers span via CSS), so it keeps the
    // unchunked row list.
    const layoutRows = useMemo<LayoutRow[]>(() => {
      if (!multiColumn || !virtual) return flatRows;
      const out: LayoutRow[] = [];
      let bucket: OptionRow[] = [];
      const flush = () => {
        if (bucket.length) {
          out.push({
            type: 'grid-row',
            items: bucket,
            key: `__row_${out.length}`,
          });
          bucket = [];
        }
      };
      flatRows.forEach((row) => {
        if (row.type === 'group') {
          flush();
          out.push(row);
        } else {
          bucket.push(row);
          if (bucket.length === columns) flush();
        }
      });
      flush();
      return out;
    }, [flatRows, multiColumn, virtual, columns]);

    // Leaf index -> layout row index, so keyboard navigation (which works on
    // flat leaf indices) can scroll the virtual viewport to the right row.
    const leafToRow = useMemo(() => {
      const map: number[] = [];
      layoutRows.forEach((row, idx) => {
        if (row.type === 'option') {
          map[row.leafIndex] = idx;
        } else if (row.type === 'grid-row') {
          row.items.forEach((item) => {
            map[item.leafIndex] = idx;
          });
        }
      });
      return map;
    }, [layoutRows]);

    const {
      start,
      end,
      offsetY,
      totalHeight,
      viewportRef,
      onScroll,
      scrollToIndex,
    } = useVirtualList({
      itemCount: virtual ? layoutRows.length : 0,
      itemHeight,
    });

    // Expose the virtual scroll API to the parent. The parent passes a flat
    // leaf index (keyboard focus order); we convert it to a layout row index.
    useEffect(() => {
      if (!virtual || !virtualApiRef) return;
      virtualApiRef.current = {
        scrollToIndex: (leafIndex: number) => {
          scrollToIndex(leafToRow[leafIndex] ?? 0);
        },
      };
      return () => {
        if (virtualApiRef.current) {
          virtualApiRef.current = null;
        }
      };
    }, [virtual, virtualApiRef, scrollToIndex, leafToRow]);

    // Reset scroll position when options change.
    useEffect(() => {
      if (virtual) {
        scrollToIndex(0);
      }
    }, [options, virtual, scrollToIndex]);

    // Bring the focused option into view.
    useEffect(() => {
      if (leaves.length === 0) return;
      if (focusedKey === '') return;
      const leafIndex = leaves.findIndex((o) => o.value === focusedKey);
      if (leafIndex < 0) return;

      if (virtual) {
        scrollToIndex(leafToRow[leafIndex] ?? 0);
        return;
      }

      const container = rootRef.current;
      if (!container) return;
      // Headers have no role="option", so element order matches leaf order.
      const optionElements = container.querySelectorAll('[role="option"]');
      const targetElement = optionElements[leafIndex] as
        | HTMLElement
        | undefined;
      if (targetElement) {
        // Use manual scroll calculation instead of scrollIntoView to avoid
        // scrolling the entire page (the popup is rendered in a portal).
        const containerRect = container.getBoundingClientRect();
        const targetRect = targetElement.getBoundingClientRect();
        if (targetRect.bottom > containerRect.bottom) {
          container.scrollTop += targetRect.bottom - containerRect.bottom;
        } else if (targetRect.top < containerRect.top) {
          container.scrollTop -= containerRect.top - targetRect.top;
        }
      }
    }, [focusedKey, virtual, leaves, leafToRow, scrollToIndex, rootRef]);

    const isEmpty = leaves.length === 0;
    const ctxValue = {
      prefixCls,
      selectedKeys,
      focusedKey,
      multiple,
      looseMatch,
      onSelect,
    };

    // ----- Virtual: render the visible window of layout rows -----
    if (virtual && !isEmpty) {
      const visibleRows = layoutRows.slice(start, end);
      return (
        <div
          {...rest}
          className={clsx(
            `${prefixCls}-popup`,
            `${prefixCls}-popup-virtual`,
            popupClassName,
          )}
          style={popupStyle}
          ref={rootRef}
          role="listbox"
          aria-multiselectable={multiple || undefined}
          tabIndex={-1}
        >
          <OptionsCtx.Provider value={ctxValue}>
            <div
              className={`${prefixCls}-popup-viewport`}
              ref={viewportRef}
              onScroll={onScroll}
              style={{ maxHeight: listHeight, overflowY: 'auto' }}
            >
              <div style={{ height: totalHeight, position: 'relative' }}>
                {visibleRows.map((row, i) => {
                  const rowStyle: React.CSSProperties = {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: itemHeight,
                    transform: `translateY(${offsetY + i * itemHeight}px)`,
                  };
                  if (row.type === 'group') {
                    return (
                      <Group
                        key={row.key}
                        prefixCls={prefixCls}
                        label={row.label}
                        style={rowStyle}
                      />
                    );
                  }
                  if (row.type === 'grid-row') {
                    return (
                      <div
                        key={row.key}
                        className={`${prefixCls}-popup-grid-row`}
                        style={{
                          ...rowStyle,
                          display: 'grid',
                          gridTemplateColumns: `repeat(${columns}, 1fr)`,
                        }}
                      >
                        {row.items.map((item) => (
                          <Option
                            {...item.option}
                            key={item.key}
                            dataTestId={`${dataTestId}-${item.leafIndex}`}
                          />
                        ))}
                      </div>
                    );
                  }
                  return (
                    <Option
                      {...row.option}
                      key={row.key}
                      dataTestId={`${dataTestId}-${row.leafIndex}`}
                      style={rowStyle}
                    />
                  );
                })}
              </div>
            </div>
          </OptionsCtx.Provider>
        </div>
      );
    }

    // ----- Default mode (non-virtual) -----
    return (
      <div
        {...rest}
        className={clsx(
          `${prefixCls}-popup`,
          { [`${prefixCls}-popup-grid`]: multiColumn },
          popupClassName,
        )}
        style={{
          ...popupStyle,
          ...(multiColumn
            ? ({ '--yee-select-columns': columns } as React.CSSProperties)
            : undefined),
        }}
        ref={rootRef}
        role="listbox"
        aria-multiselectable={multiple || undefined}
        tabIndex={-1}
      >
        {isEmpty ? (
          <div className={`${prefixCls}-empty`}>{select.noData}</div>
        ) : (
          <OptionsCtx.Provider value={ctxValue}>
            {layoutRows.map((row) => {
              if (row.type === 'group') {
                return (
                  <Group
                    key={row.key}
                    prefixCls={prefixCls}
                    label={row.label}
                  />
                );
              }
              if (row.type === 'option') {
                return (
                  <Option
                    {...row.option}
                    key={row.key}
                    dataTestId={`${dataTestId}-${row.leafIndex}`}
                  />
                );
              }
              return null;
            })}
          </OptionsCtx.Provider>
        )}
      </div>
    );
  },
);

export default Options;
