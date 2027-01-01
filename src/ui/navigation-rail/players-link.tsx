import React from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from './navigation-rail-link';
import { PlayerIcon } from 'csdm/ui/icons/player-icon';

export function PlayersLink() {
  return (
    <NavigationRailLink
      icon={<PlayerIcon />}
      tooltip={<Trans context="Tooltip">Players</Trans>}
      link={{ to: '/players' }}
    />
  );
}
