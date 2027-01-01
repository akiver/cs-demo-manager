import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ContextMenuItem } from 'csdm/ui/components/context-menu/context-menu-item';
import { ContextMenuShortcut } from 'csdm/ui/components/context-menu/context-menu-shortcut';

type Props = {
  onClick: () => void;
};

export function CopyFileItem({ onClick }: Props) {
  return (
    <ContextMenuItem onClick={onClick}>
      <p>
        <Trans context="Copy context menu">File</Trans>
      </p>
      <ContextMenuShortcut name="copyFiles" />
    </ContextMenuItem>
  );
}
