import { useEffect, useEffectEvent } from 'react';
import { isEditableTarget } from './keyboard';
import { isShortcutEvent, type ShortcutName } from './keyboard-shortcut';

type Options = {
  ignoreEditableTargets?: boolean;
};

export function useKeyboardShortcut(
  name: ShortcutName,
  onTrigger: (event: KeyboardEvent) => void,
  { ignoreEditableTargets = false }: Options = {},
) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isShortcutEvent(event, name) || (ignoreEditableTargets && isEditableTarget(event.target))) {
      return;
    }

    onTrigger(event);
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
}
