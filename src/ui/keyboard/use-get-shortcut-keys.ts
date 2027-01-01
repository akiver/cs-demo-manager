import { useLingui } from '@lingui/react/macro';
import { shortcuts, type KeyboardShortcut, type ShortcutName } from './keyboard-shortcut';

export function useGetShortcutKeys() {
  const { t } = useLingui();

  const getKeyLabel = (key: string) => {
    switch (key) {
      case 'arrowdown':
        return '↓';
      case 'arrowleft':
        return '←';
      case 'arrowright':
        return '→';
      case 'backspace':
        return '⟵';
      case 'enter':
        return t({
          context: 'Keyboard shortcut',
          message: 'Enter',
        });
      default:
        return key.toUpperCase();
    }
  };

  return (name: ShortcutName) => {
    const { key, ctrlOrCmd, shift, alt }: KeyboardShortcut = shortcuts[name];
    const keys: string[] = [];
    if (ctrlOrCmd) {
      keys.push(window.csdm.isMac ? '⌘' : 'CTRL');
    }
    if (alt) {
      keys.push(window.csdm.isMac ? '⌥' : 'ALT');
    }
    if (shift) {
      keys.push('Shift');
    }
    keys.push(getKeyLabel(key));

    return keys;
  };
}
