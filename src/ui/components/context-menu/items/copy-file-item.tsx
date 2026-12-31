import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ContextMenuItem } from 'csdm/ui/components/context-menu/context-menu-item';
import { modifierKey } from 'csdm/ui/keyboard/keyboard-shortcut';

type Props = {
  onClick: () => void;
};

export function CopyFileItem({ onClick }: Props) {
  return (
    <ContextMenuItem onClick={onClick}>
      <p>
        <Trans context="Copy context menu">File</Trans>
      </p>
      <p className="text-caption">{modifierKey}+C</p>
    </ContextMenuItem>
  );
}
