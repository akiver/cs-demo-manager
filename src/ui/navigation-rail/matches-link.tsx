import React from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from 'csdm/ui/navigation-rail/navigation-rail-link';
import { CalendarIcon } from 'csdm/ui/icons/calendar-icon';

export function MatchesLink() {
  return (
    <NavigationRailLink
      icon={<CalendarIcon />}
      tooltip={<Trans context="Tooltip">Matches</Trans>}
      link={{ to: '/matches' }}
    />
  );
}
