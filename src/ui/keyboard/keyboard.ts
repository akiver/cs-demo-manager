export function isCtrlOrCmdEvent(event: MouseEvent | KeyboardEvent) {
  return (window.csdm.isMac && event.metaKey) || (!window.csdm.isMac && event.ctrlKey);
}

export function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}
