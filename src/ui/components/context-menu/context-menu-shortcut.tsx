import React from 'react';
import type { ShortcutName } from 'csdm/ui/keyboard/keyboard-shortcut';
import { useGetShortcutKeys } from 'csdm/ui/keyboard/use-get-shortcut-keys';

type Props = {
  name: ShortcutName;
};

export function ContextMenuShortcut({ name }: Props) {
  const getShortcutKeys = useGetShortcutKeys();

  return <p className="text-caption">{getShortcutKeys(name).join('+')}</p>;
}
