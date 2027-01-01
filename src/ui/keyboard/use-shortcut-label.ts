import type { ShortcutName } from './keyboard-shortcut';
import { useGetShortcutKeys } from './use-get-shortcut-keys';

export function useShortcutLabel(name: ShortcutName) {
  const getShortcutKeys = useGetShortcutKeys();

  return getShortcutKeys(name).join('+');
}
