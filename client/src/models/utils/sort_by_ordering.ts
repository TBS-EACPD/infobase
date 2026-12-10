import _ from "lodash";

// Pipeline placeholder for rows that were not given a real sequence number.
const UNORDERED_SENTINEL = 999999999;

export const ordering_sort_value = (value: unknown): number => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n >= UNORDERED_SENTINEL) {
    return Number.POSITIVE_INFINITY;
  }
  return n;
};

// Explicit ordering numbers come first. Rows that share a number, or have no
// number, keep the previous presentation order (usually name).
export const sort_by_ordering = <T>(
  items: readonly T[],
  get_ordering: (item: T) => unknown = (item) =>
    (item as { ordering?: unknown }).ordering,
  get_name: (item: T) => string = (item) =>
    String((item as { name?: string }).name || "")
): T[] =>
  _.chain(items)
    .sortBy(get_name)
    .sortBy((item) => ordering_sort_value(get_ordering(item)))
    .value();
