import React from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from './navigation-rail-link';
import { TeamIcon } from 'csdm/ui/icons/team-icon';

export function TeamsLink() {
  return (
    <NavigationRailLink icon={<TeamIcon />} tooltip={<Trans context="Tooltip">Teams</Trans>} link={{ to: '/teams' }} />
  );
}
