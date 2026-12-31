export function isCtrlOrCmdEvent(event: MouseEvent | KeyboardEvent) {
  return (window.csdm.isMac && event.metaKey) || (!window.csdm.isMac && event.ctrlKey);
}

export function isSelectAllKeyboardEvent(event: KeyboardEvent): boolean {
  if (event.key.toLocaleLowerCase() !== 'a') {
    return false;
  }

  return isCtrlOrCmdEvent(event);
}

export function isCopyKeyboardEvent(event: KeyboardEvent): boolean {
  return event.key.toLocaleLowerCase() === 'c' && isCtrlOrCmdEvent(event) && !event.shiftKey && !event.altKey;
}

export function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

export function hasModifierKey(event: KeyboardEvent) {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}
