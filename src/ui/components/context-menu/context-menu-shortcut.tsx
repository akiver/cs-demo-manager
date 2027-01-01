import React from 'react';
import type { ShortcutName } from 'csdm/ui/keyboard/keyboard-shortcut';
import { useShortcutLabel } from 'csdm/ui/keyboard/use-shortcut-label';

type Props = {
  name: ShortcutName;
};

export function ContextMenuShortcut({ name }: Props) {
  const shortcut = useShortcutLabel(name);

  return <p className="text-caption">{shortcut}</p>;
}
