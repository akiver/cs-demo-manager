import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ContextMenuItem } from 'csdm/ui/components/context-menu/context-menu-item';
import { ContextMenuShortcut } from 'csdm/ui/components/context-menu/context-menu-shortcut';

type Props = {
  onClick: () => void;
};

export function DetailsItem({ onClick }: Props) {
  return (
    <ContextMenuItem onClick={onClick}>
      <p>
        <Trans context="Context menu">Details</Trans>
      </p>
      <ContextMenuShortcut name="openDetails" />
    </ContextMenuItem>
  );
}
