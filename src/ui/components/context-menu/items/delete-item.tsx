import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ContextMenuItem } from '../context-menu-item';
import { ContextMenuShortcut } from '../context-menu-shortcut';

type Props = {
  onClick: () => void;
};

export function DeleteItem({ onClick }: Props) {
  return (
    <ContextMenuItem onClick={onClick}>
      <p>
        <Trans context="Context menu">Delete</Trans>
      </p>
      <ContextMenuShortcut name="delete" />
    </ContextMenuItem>
  );
}
