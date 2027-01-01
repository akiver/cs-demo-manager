import { useEffect, useEffectEvent } from 'react';
import { isShortcutEvent, type ShortcutName } from './keyboard-shortcut';

export function useKeyboardShortcut(name: ShortcutName, onTrigger: (event: KeyboardEvent) => void) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (isShortcutEvent(event, name)) {
      onTrigger(event);
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
}
