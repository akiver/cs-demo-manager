export function isCellTextSelected() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    return false;
  }

  // Only a selection made inside a single cell means that the user wants its text.
  const cell = selection.anchorNode?.parentElement?.closest('td');

  return cell?.contains(selection.focusNode) ?? false;
}
