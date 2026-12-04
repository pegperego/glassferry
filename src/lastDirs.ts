// The last folder visited on each connection, remembered on this computer
// (localStorage, not connections.json: it is state, not configuration, and
// does not travel with an export). Storage may be unavailable: then nothing
// is remembered.

const KEY = "gf.connections.lastDir";

function readAll(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw === null ? {} : JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function lastDir(connectionId: string): string | null {
  const dir = readAll()[connectionId];
  return typeof dir === "string" && dir.startsWith("/") ? dir : null;
}

export function rememberDir(connectionId: string, dir: string): void {
  const all = readAll();
  if (all[connectionId] === dir) return;
  all[connectionId] = dir;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // A convenience: ignore storage failures.
  }
}

/** Folders to try when a connection opens, in order: an explicit folder
 * (a bookmark), else the last folder visited (when the connection wants it),
 * the configured start folder, the home. */
export function startFolders(
  explicit: string | undefined,
  last: string | null,
  connection: { reopenLastDir: boolean; remoteDir: string | null },
  home: string,
): string[] {
  if (explicit !== undefined) return [explicit];
  const list = [connection.reopenLastDir ? last : null, connection.remoteDir, home].filter((d): d is string => !!d);
  return [...new Set(list)];
}
