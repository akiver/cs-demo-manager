const { isMac } = window.csdm;

export const modifierKey = isMac ? '⌘' : 'CTRL';
export const showCommentKey = 'C';

type KeyboardShortcut = {
  key: string;
  ctrlOrCmd?: boolean;
  shift?: boolean;
  alt?: boolean;
};

export const shortcuts = {
  viewerPlayPause: { key: ' ' },
  viewerIncreaseSpeed: { key: 'ArrowRight' },
  viewerDecreaseSpeed: { key: 'ArrowLeft' },
  viewerNextRound: { key: 'n' },
  viewerPreviousRound: { key: 'p' },
  viewerToggleFullscreen: { key: 'f' },
  viewerToggleDrawing: { key: 'd' },
  viewerUndoDrawing: { key: 'z', ctrlOrCmd: true },
  viewerRedoDrawing: { key: 'z', ctrlOrCmd: true, shift: true },
  viewerClearDrawing: { key: 'x', ctrlOrCmd: true },
} satisfies Record<string, KeyboardShortcut>;

export type ShortcutName = keyof typeof shortcuts;

export function isShortcutEvent(event: KeyboardEvent, name: ShortcutName) {
  const { key, ctrlOrCmd = false, shift = false, alt = false }: KeyboardShortcut = shortcuts[name];

  return (
    event.key.toLowerCase() === key.toLowerCase() &&
    event.metaKey === (isMac && ctrlOrCmd) &&
    event.ctrlKey === (!isMac && ctrlOrCmd) &&
    event.shiftKey === shift &&
    event.altKey === alt
  );
}

export function getShortcutKeys(name: ShortcutName) {
  const { key, ctrlOrCmd, shift, alt }: KeyboardShortcut = shortcuts[name];
  const keys: string[] = [];
  if (ctrlOrCmd) {
    keys.push(modifierKey);
  }
  if (alt) {
    keys.push(isMac ? '⌥' : 'ALT');
  }
  if (shift) {
    keys.push('Shift');
  }
  keys.push(key.length === 1 ? key.toUpperCase() : key);

  return keys;
}
