import { describe, expect, it } from "vitest";
import { startFolders } from "./lastDirs";

describe("startFolders", () => {
  const conn = (reopenLastDir: boolean, remoteDir: string | null) => ({ reopenLastDir, remoteDir });

  it("prefers a bookmark, then the last folder, the configured one, the home", () => {
    expect(startFolders("/bm", "/last", conn(true, "/srv"), "/home/u")).toEqual(["/bm"]);
    expect(startFolders(undefined, "/last", conn(true, "/srv"), "/home/u")).toEqual(["/last", "/srv", "/home/u"]);
    expect(startFolders(undefined, "/last", conn(false, "/srv"), "/home/u")).toEqual(["/srv", "/home/u"]);
    expect(startFolders(undefined, null, conn(true, null), "/home/u")).toEqual(["/home/u"]);
    expect(startFolders(undefined, "/home/u", conn(true, null), "/home/u")).toEqual(["/home/u"]);
  });
});
