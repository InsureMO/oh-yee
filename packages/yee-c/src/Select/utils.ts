import type { Option, OptionGroup, OptionOrGroup } from './interface';

/** A group header row in the render sequence. */
export interface GroupRow {
  type: 'group';
  label: OptionOrGroup['label'];
  key: string;
}

/** A selectable option row in the render sequence. */
export interface OptionRow {
  type: 'option';
  option: Option;
  /** Index into the flattened leaf list (drives keyboard focus / test ids). */
  leafIndex: number;
  key: string;
}

export type RenderRow = GroupRow | OptionRow;

export interface FlattenedOptions {
  /** Selectable leaf options in render order (empty groups are dropped). */
  leaves: Array<Option>;
  /** Render sequence including group header rows. */
  rows: Array<RenderRow>;
}

export function isGroupOption(option: OptionOrGroup): option is OptionGroup {
  return Array.isArray((option as OptionGroup).options);
}

/**
 * Flatten a possibly-grouped options array into leaf options (for value
 * lookup / keyboard navigation) plus a render row sequence (headers
 * interleaved with options). Nested groups are treated as plain options.
 */
export function flattenOptions(
  options: Array<OptionOrGroup>,
): FlattenedOptions {
  const leaves: Array<Option> = [];
  const rows: Array<RenderRow> = [];

  options.forEach((option, i) => {
    if (isGroupOption(option)) {
      if (option.options.length === 0) return;
      rows.push({
        type: 'group',
        label: option.label,
        key: `__group_${i}`,
      });
      option.options.forEach((child) => {
        leaves.push(child);
        rows.push({
          type: 'option',
          option: child,
          leafIndex: leaves.length - 1,
          key: String(child.value),
        });
      });
      return;
    }
    leaves.push(option);
    rows.push({
      type: 'option',
      option,
      leafIndex: leaves.length - 1,
      key: String(option.value),
    });
  });

  return { leaves, rows };
}

/**
 * Re-attach filtered leaf options to their original groups (by object
 * identity). Custom `onFilter` implementations receive flat leaf options;
 * this restores the group structure in the result. Ungrouped options keep
 * the result order after the groups.
 */
export function regroupOptions(
  result: Array<Option>,
  original: Array<OptionOrGroup>,
): Array<OptionOrGroup> {
  const ownerMap = new Map<Option, OptionGroup>();
  original.forEach((opt) => {
    if (isGroupOption(opt)) {
      opt.options.forEach((child) => ownerMap.set(child, opt));
    }
  });
  if (ownerMap.size === 0) return result;

  const keptInGroup = new Set<Option>();
  const loose: Array<Option> = [];
  result.forEach((item) => {
    if (!isGroupOption(item) && ownerMap.has(item)) {
      keptInGroup.add(item);
    } else {
      loose.push(item);
    }
  });

  const out: Array<OptionOrGroup> = [];
  original.forEach((opt) => {
    if (isGroupOption(opt)) {
      const children = opt.options.filter((c) => keptInGroup.has(c));
      if (children.length) out.push({ ...opt, options: children });
    }
  });
  return [...out, ...loose];
}
