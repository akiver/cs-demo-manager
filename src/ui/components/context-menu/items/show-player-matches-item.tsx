import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { buildPlayerMatchesLink } from 'csdm/ui/links';
import { ContextMenuItem } from 'csdm/ui/components/context-menu/context-menu-item';

type Props = {
  steamIds: string[];
};

export function ShowPlayerMatchesItem({ steamIds }: Props) {
  const navigate = useNavigate();

  const onClick = async () => {
    await navigate(buildPlayerMatchesLink(steamIds[0]));
  };

  return (
    <ContextMenuItem onClick={onClick} isDisabled={steamIds.length === 0}>
      <Trans context="Context menu">Show matches</Trans>
    </ContextMenuItem>
  );
}
