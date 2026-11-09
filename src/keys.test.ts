import { describe, expect, it } from "vitest";
import { keys, primary, withKeys } from "./keys";

describe("keys", () => {
  it("keeps macOS labels on macOS", () => {
    expect(keys("⇧⌘N", true)).toBe("⇧⌘N");
    expect(withKeys("Cerca (⌘F)", true)).toBe("Cerca (⌘F)");
  });

  it("converts labels for Windows and Linux", () => {
    expect(keys("⌘K", false)).toBe("Ctrl+K");
    expect(keys("⇧⌘N", false)).toBe("Ctrl+Shift+N");
    expect(keys("⌥⌘T", false)).toBe("Ctrl+Alt+T");
    expect(keys("⇧⌘.", false)).toBe("Ctrl+Shift+.");
    expect(keys("⌘⌫", false)).toBe("Ctrl+Backspace");
    expect(keys("⌘,", false)).toBe("Ctrl+,");
    expect(keys("F5", false)).toBe("F5");
    expect(withKeys("Segnalibri (⌘D aggiunge o toglie)", false)).toBe("Segnalibri (Ctrl+D aggiunge o toglie)");
    expect(withKeys("Mostra file nascosti (⇧⌘.)", false)).toBe("Mostra file nascosti (Ctrl+Shift+.)");
  });

  it("checks the platform's modifier", () => {
    expect(primary({ metaKey: true, ctrlKey: false }, true)).toBe(true);
    expect(primary({ metaKey: false, ctrlKey: true }, true)).toBe(false);
    expect(primary({ metaKey: false, ctrlKey: true }, false)).toBe(true);
    expect(primary({ metaKey: true, ctrlKey: false }, false)).toBe(false);
  });
});
