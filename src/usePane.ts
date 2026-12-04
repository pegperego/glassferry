import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FileEntry } from "./api";
import { emptySelection, pruneSelection, visibleEntries, type Selection, type Sort } from "./fileList";

export type Lister = (path: string) => Promise<FileEntry[]>;

export interface PaneState {
  path: string | null;
  entries: FileEntry[];
  /** Entries after hidden-file filter and sorting, as displayed. */
  visible: FileEntry[];
  loading: boolean;
  error: string | null;
  /** Information about the folder opened (e.g. the last folder was gone, another one was opened). */
  notice: string | null;
  sort: Sort;
  showHidden: boolean;
  selection: Selection;
  setSort: (sort: Sort) => void;
  setShowHidden: (show: boolean) => void;
  setSelection: (selection: Selection) => void;
  /** Loads `path`; `focus` is the entry to put the cursor on (e.g. the dir we came from).
   * Resolves to the entries loaded, or null when it failed (the error is shown). */
  navigate: (path: string, focus?: string) => Promise<FileEntry[] | null>;
  /** Lists a folder without going there (e.g. to check a typed path first). */
  peek: Lister;
  /** Reloads the current directory; `focus` selects that entry afterwards. */
  refresh: (focus?: string) => Promise<void>;
}

/** `initialPath`: the folder to open, or folders to try in order (the first
 * that opens wins, e.g. last folder visited, configured folder, home). Keep
 * an array stable (from state): a new one reopens the pane. */
export function usePane(list: Lister, initialPath: string | readonly string[] | null): PaneState {
  const [path, setPath] = useState<string | null>(null);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>({ key: "name", ascending: true });
  const [showHidden, setShowHidden] = useState(false);
  const [selection, setSelection] = useState<Selection>(emptySelection);
  // Only the latest request may update the state (fast navigation).
  const requestId = useRef(0);

  const load = useCallback(
    async (target: string, onLoaded: (entries: FileEntry[]) => void): Promise<FileEntry[] | null> => {
      const id = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const result = await list(target);
        if (id !== requestId.current) return null;
        setEntries(result);
        setPath(target);
        setNotice(null);
        onLoaded(result);
        return result;
      } catch (e) {
        if (id === requestId.current) setError(String(e));
        return null;
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [list],
  );

  const navigate = useCallback(
    (target: string, focus?: string) =>
      load(target, () =>
        setSelection(
          focus ? { selected: new Set([focus]), cursor: focus, anchor: focus } : emptySelection,
        ),
      ),
    [load],
  );

  const refresh = useCallback(
    async (focus?: string) => {
      if (path === null) return;
      void (await load(path, (result) =>
        setSelection((current) =>
          focus && result.some((e) => e.name === focus)
            ? { selected: new Set([focus]), cursor: focus, anchor: focus }
            : pruneSelection(current, result.map((e) => e.name)),
        ),
      ));
    },
    [load, path],
  );

  // A new lister (e.g. another session) starts from a clean state.
  useEffect(() => {
    requestId.current++;
    setPath(null);
    setEntries([]);
    setError(null);
    setSelection(emptySelection);
    setNotice(null);
    if (initialPath === null) return;
    const candidates = typeof initialPath === "string" ? [initialPath] : [...new Set(initialPath)];
    let cancelled = false;
    void (async () => {
      for (const [i, candidate] of candidates.entries()) {
        if (cancelled) return;
        if ((await navigate(candidate)) !== null) {
          if (i > 0 && !cancelled) setNotice(`${candidates[0]} non è più disponibile: aperta ${candidate}`);
          return;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPath, navigate]);

  const visible = useMemo(() => visibleEntries(entries, sort, showHidden), [entries, sort, showHidden]);

  return {
    path,
    entries,
    visible,
    loading,
    error,
    notice,
    sort,
    showHidden,
    selection,
    setSort,
    setShowHidden,
    setSelection,
    navigate,
    peek: list,
    refresh,
  };
}
