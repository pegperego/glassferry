// Pure list logic shared by both panes: visibility, sorting, selection.

import { isDirLike, type FileEntry } from "./api";

export type SortKey = "name" | "size" | "modified";

export interface Sort {
  key: SortKey;
  ascending: boolean;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** Directories always come first; within each group the chosen key applies. */
export function visibleEntries(entries: FileEntry[], sort: Sort, showHidden: boolean): FileEntry[] {
  const direction = sort.ascending ? 1 : -1;
  return entries
    .filter((e) => showHidden || !e.name.startsWith("."))
    .sort((a, b) => {
      const dirFirst = Number(isDirLike(b)) - Number(isDirLike(a));
      if (dirFirst !== 0) return dirFirst;
      let result = 0;
      if (sort.key === "size") result = (a.size ?? 0) - (b.size ?? 0);
      else if (sort.key === "modified") result = (a.modified ?? 0) - (b.modified ?? 0);
      if (result === 0) result = collator.compare(a.name, b.name);
      return result * direction;
    });
}

export function toggleSort(current: Sort, key: SortKey): Sort {
  return current.key === key ? { key, ascending: !current.ascending } : { key, ascending: true };
}

export interface Selection {
  selected: ReadonlySet<string>;
  /** Row with keyboard focus. */
  cursor: string | null;
  /** Fixed end of a shift-range. */
  anchor: string | null;
}

export const emptySelection: Selection = { selected: new Set(), cursor: null, anchor: null };

function range(names: string[], from: string | null, to: string): Set<string> {
  const start = from === null ? -1 : names.indexOf(from);
  const end = names.indexOf(to);
  if (start < 0) return new Set([to]);
  const [lo, hi] = start <= end ? [start, end] : [end, start];
  return new Set(names.slice(lo, hi + 1));
}

/** Mouse click with Finder semantics: plain, cmd (toggle), shift (range). */
export function clickSelect(
  selection: Selection,
  names: string[],
  name: string,
  modifiers: { toggle: boolean; extend: boolean },
): Selection {
  if (modifiers.extend) {
    return { selected: range(names, selection.anchor, name), cursor: name, anchor: selection.anchor ?? name };
  }
  if (modifiers.toggle) {
    const selected = new Set(selection.selected);
    if (selected.has(name)) selected.delete(name);
    else selected.add(name);
    return { selected, cursor: name, anchor: name };
  }
  return { selected: new Set([name]), cursor: name, anchor: name };
}

/** Arrow keys / Home / End. `delta` is clamped to the list bounds. */
export function moveCursor(selection: Selection, names: string[], delta: number, extend: boolean): Selection {
  if (names.length === 0) return emptySelection;
  const current = selection.cursor === null ? -1 : names.indexOf(selection.cursor);
  const start = current < 0 ? (delta > 0 ? -1 : names.length) : current;
  const next = names[Math.max(0, Math.min(names.length - 1, start + delta))];
  if (extend) {
    const anchor = selection.anchor ?? selection.cursor ?? next;
    return { selected: range(names, anchor, next), cursor: next, anchor };
  }
  return { selected: new Set([next]), cursor: next, anchor: next };
}

export function selectAll(names: string[]): Selection {
  return { selected: new Set(names), cursor: names[0] ?? null, anchor: names[0] ?? null };
}

/** Drops names that no longer exist (after a refresh). */
export function pruneSelection(selection: Selection, names: string[]): Selection {
  const present = new Set(names);
  const selected = new Set([...selection.selected].filter((n) => present.has(n)));
  return {
    selected,
    cursor: selection.cursor !== null && present.has(selection.cursor) ? selection.cursor : null,
    anchor: selection.anchor !== null && present.has(selection.anchor) ? selection.anchor : null,
  };
}

/** The pane's filter as a test on names: plain text is contained in the name,
 * `*` and `?` make a pattern on the whole name (like the search); both
 * case-insensitive. Empty = everything. */
export function nameFilter(text: string): (name: string) => boolean {
  const query = text.trim().toLocaleLowerCase();
  if (query === "") return () => true;
  if (!/[*?]/.test(query)) return (name) => name.toLocaleLowerCase().includes(query);
  const source = query.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  const pattern = new RegExp(`^${source}$`, "s");
  return (name) => pattern.test(name.toLocaleLowerCase());
}

export function filterEntries(entries: FileEntry[], text: string): FileEntry[] {
  if (text.trim() === "") return entries;
  const matches = nameFilter(text);
  return entries.filter((e) => matches(e.name));
}

/** Pause after which typed letters start a new search, in ms. */
export const TYPE_AHEAD_RESET = 1000;

/**
 * Where typing moves the cursor: the first name (in display order) starting
 * with `typed`, case-insensitive. The same letter repeated ("aaa") goes to
 * the next name starting with it after the cursor, wrapping. Null: no match.
 */
export function typeAheadTarget(names: string[], typed: string, cursor: string | null): string | null {
  const text = typed.toLocaleLowerCase();
  if (text === "") return null;
  const lower = names.map((n) => n.toLocaleLowerCase());
  const repeated = text.length > 1 && [...text].every((c) => c === text[0]);
  if (repeated && !lower.some((n) => n.startsWith(text))) {
    const start = cursor === null ? -1 : names.indexOf(cursor);
    for (let step = 1; step <= names.length; step++) {
      const i = (start + step) % names.length;
      if (lower[i].startsWith(text[0])) return names[i];
    }
    return null;
  }
  const found = lower.findIndex((n) => n.startsWith(text));
  return found < 0 ? null : names[found];
}
