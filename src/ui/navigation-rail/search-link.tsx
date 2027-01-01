import React from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from './navigation-rail-link';
import { DatabaseSearchIcon } from '../icons/database-search-icon';

export function SearchLink() {
  return (
    <NavigationRailLink
      icon={<DatabaseSearchIcon />}
      tooltip={<Trans context="Tooltip">Search</Trans>}
      link={{ to: '/search' }}
    />
  );
}
