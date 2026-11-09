// Keyboard shortcuts per platform: ⌘ on macOS, Ctrl on Windows and Linux
// (where the ⌘ key is Windows/Super, which the system keeps for itself).
// Labels are written the macOS way ("⇧⌘N") and converted here.

export const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

/** The shortcut modifier is held: ⌘ on macOS, Ctrl elsewhere. */
export function primary(e: { metaKey: boolean; ctrlKey: boolean }, mac = IS_MAC): boolean {
  return mac ? e.metaKey : e.ctrlKey;
}

const NAMES: Record<string, string> = { "⌃": "Ctrl", "⌥": "Alt", "⇧": "Shift", "⌘": "Ctrl" };
const KEYS: Record<string, string> = { "⌫": "Backspace", "↩": "Invio", "↑": "Su", "↓": "Giù" };

/** "⇧⌘N" → "Ctrl+Shift+N" outside macOS; unchanged on macOS. */
export function keys(label: string, mac = IS_MAC): string {
  if (mac) return label;
  let i = 0;
  const mods: string[] = [];
  while (i < label.length && NAMES[label[i]]) mods.push(label[i++]);
  if (mods.length === 0) return label;
  // Windows order: Ctrl, Alt, Shift.
  const order = ["⌘", "⌃", "⌥", "⇧"];
  const names = mods.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((m) => NAMES[m]);
  const rest = label.slice(i);
  return [...names, KEYS[rest] ?? rest.toUpperCase()].join("+");
}

/** Replaces every shortcut in a text ("Cerca (⌘F)") with this platform's form. */
export function withKeys(text: string, mac = IS_MAC): string {
  if (mac) return text;
  return text.replace(/[⌃⌥⇧⌘]+[^\s)]+/g, (label) => keys(label, false));
}
