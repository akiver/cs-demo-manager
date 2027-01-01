import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ContextMenuItem } from '../context-menu-item';
import { ContextMenuShortcut } from '../context-menu-shortcut';

type Props = {
  onClick: () => void;
};

export function RenameItem({ onClick }: Props) {
  return (
    <ContextMenuItem onClick={onClick}>
      <p>
        <Trans context="Context menu">Rename</Trans>
      </p>
      <ContextMenuShortcut name="rename" />
    </ContextMenuItem>
  );
}
