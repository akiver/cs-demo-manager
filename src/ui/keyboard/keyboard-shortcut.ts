const { isMac } = window.csdm;

export const modifierKey = isMac ? '⌘' : 'CTRL';

export type KeyboardShortcut = {
  key: Lowercase<string>;
  ctrlOrCmd?: boolean;
  shift?: boolean;
  alt?: boolean;
};

export const shortcuts = {
  selectAll: { key: 'a', ctrlOrCmd: true },
  openDetails: isMac ? { key: 'arrowdown', ctrlOrCmd: true } : { key: 'enter' },
  copyFiles: { key: 'c', ctrlOrCmd: true },
  rename: { key: isMac ? 'enter' : 'f2' },
  delete: { key: 'backspace' },
  editTags: { key: 't' },
  editComment: { key: 'c' },
  viewerPlayPause: { key: ' ' },
  viewerIncreaseSpeed: { key: 'arrowright' },
  viewerDecreaseSpeed: { key: 'arrowleft' },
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
    event.key.toLowerCase() === key &&
    event.metaKey === (isMac && ctrlOrCmd) &&
    event.ctrlKey === (!isMac && ctrlOrCmd) &&
    event.shiftKey === shift &&
    event.altKey === alt
  );
}
