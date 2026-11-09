import { describe, expect, it } from "vitest";
import type { FileEntry } from "./api";
import { clickSelect, emptySelection, filterEntries, moveCursor, nameFilter, pruneSelection, typeAheadTarget, visibleEntries } from "./fileList";

const entry = (name: string, kind: FileEntry["kind"], size = 0, modified = 0): FileEntry => ({
  name,
  kind,
  targetIsDir: false,
  size,
  modified,
  permissions: 0o644,
  uid: 501,
  gid: 20,
  owner: "me",
  group: "staff",
});

describe("visibleEntries", () => {
  const entries = [
    entry("b.txt", "file", 10, 3),
    entry("file10", "file", 30, 1),
    entry("file2", "file", 20, 2),
    entry("zdir", "dir"),
    entry(".hidden", "file"),
    { ...entry("adir-link", "symlink"), targetIsDir: true },
  ];

  it("puts directories first and sorts names naturally", () => {
    const names = visibleEntries(entries, { key: "name", ascending: true }, false).map((e) => e.name);
    expect(names).toEqual(["adir-link", "zdir", "b.txt", "file2", "file10"]);
  });

  it("keeps directories first when descending by size", () => {
    const names = visibleEntries(entries, { key: "size", ascending: false }, true).map((e) => e.name);
    expect(names).toEqual(["zdir", "adir-link", "file10", "file2", "b.txt", ".hidden"]);
  });
});

describe("selection", () => {
  const names = ["a", "b", "c", "d"];

  it("extends a range from the anchor with shift-click", () => {
    let sel = clickSelect(emptySelection, names, "b", { toggle: false, extend: false });
    sel = clickSelect(sel, names, "d", { toggle: false, extend: true });
    expect([...sel.selected]).toEqual(["b", "c", "d"]);
    sel = clickSelect(sel, names, "a", { toggle: false, extend: true });
    expect([...sel.selected]).toEqual(["a", "b"]);
  });

  it("toggles single items with cmd-click", () => {
    let sel = clickSelect(emptySelection, names, "a", { toggle: false, extend: false });
    sel = clickSelect(sel, names, "c", { toggle: true, extend: false });
    sel = clickSelect(sel, names, "a", { toggle: true, extend: false });
    expect([...sel.selected]).toEqual(["c"]);
  });

  it("moves the cursor within bounds and extends with shift", () => {
    let sel = moveCursor(emptySelection, names, 1, false);
    expect(sel.cursor).toBe("a");
    sel = moveCursor(sel, names, 10, true);
    expect(sel.cursor).toBe("d");
    expect(sel.selected.size).toBe(4);
    sel = moveCursor(sel, names, -1, false);
    expect([...sel.selected]).toEqual(["c"]);
  });

  it("prunes names that disappeared", () => {
    const sel = clickSelect(emptySelection, names, "b", { toggle: false, extend: false });
    expect(pruneSelection(sel, ["a", "c"])).toEqual({ selected: new Set(), cursor: null, anchor: null });
  });
});

describe("nameFilter / filterEntries", () => {
  const entry = (name: string) => ({ name }) as FileEntry;
  const names = (list: FileEntry[]) => list.map((e) => e.name);
  const all = ["access.log", "error.log", "Error.old", "nginx.conf", "app-01.conf", "app-10.conf"].map(entry);

  it("keeps names containing the text, case-insensitive", () => {
    expect(names(filterEntries(all, "error"))).toEqual(["error.log", "Error.old"]);
    expect(names(filterEntries(all, "  "))).toHaveLength(6);
    expect(filterEntries(all, "")).toBe(all);
  });

  it("matches * and ? on the whole name", () => {
    expect(names(filterEntries(all, "*.log"))).toEqual(["access.log", "error.log"]);
    expect(names(filterEntries(all, "app-?0.conf"))).toEqual(["app-10.conf"]);
    expect(names(filterEntries(all, "app-0?.conf"))).toEqual(["app-01.conf"]);
    expect(names(filterEntries(all, "(.log"))).toEqual([]);
    expect(nameFilter("a.c*")("abc")).toBe(false);
  });
});

describe("typeAheadTarget", () => {
  const list = ["Applications", "archive", "bin", "boot", "config", "Contacts", "readme.txt"];

  it("goes to the first name starting with the text", () => {
    expect(typeAheadTarget(list, "c", null)).toBe("config");
    expect(typeAheadTarget(list, "CON", null)).toBe("config");
    expect(typeAheadTarget(list, "cont", "bin")).toBe("Contacts");
    expect(typeAheadTarget(list, "x", "bin")).toBeNull();
    expect(typeAheadTarget(list, "", "bin")).toBeNull();
  });

  it("cycles with the same letter repeated", () => {
    expect(typeAheadTarget(list, "bb", "bin")).toBe("boot");
    expect(typeAheadTarget(list, "bbb", "boot")).toBe("bin");
    expect(typeAheadTarget(list, "aa", null)).toBe("Applications");
    // A name really starting with the repeated letters wins.
    expect(typeAheadTarget(["aaa.txt", "abc"], "aa", "aaa.txt")).toBe("aaa.txt");
  });
});
