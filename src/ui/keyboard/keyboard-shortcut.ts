const { isMac } = window.csdm;

export type KeyboardShortcut = {
  key: Lowercase<string>;
  ctrlOrCmd?: boolean;
  shift?: boolean;
  alt?: boolean;
};

export const shortcuts = {
  openSettings: { key: ',', ctrlOrCmd: true },
  focusFilter: { key: 'f', ctrlOrCmd: true },
  search: { key: 'enter', ctrlOrCmd: true },
  historyBack: isMac ? { key: '[', ctrlOrCmd: true } : { key: 'arrowleft', alt: true },
  historyForward: isMac ? { key: ']', ctrlOrCmd: true } : { key: 'arrowright', alt: true },
  openPreviousSibling: { key: 'arrowleft', ctrlOrCmd: true },
  openNextSibling: { key: 'arrowright', ctrlOrCmd: true },
  previousRound: { key: 'arrowleft' },
  nextRound: { key: 'arrowright' },
  previousPlayer: { key: 'arrowleft' },
  nextPlayer: { key: 'arrowright' },
  previousPlayerRound: { key: 'arrowleft', shift: true },
  nextPlayerRound: { key: 'arrowright', shift: true },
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
