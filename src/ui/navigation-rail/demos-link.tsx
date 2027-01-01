import React from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from 'csdm/ui/navigation-rail/navigation-rail-link';
import { DemFileIcon } from 'csdm/ui/icons/dem-file-icon';

export function DemosLink() {
  return (
    <NavigationRailLink
      icon={<DemFileIcon />}
      tooltip={<Trans context="Tooltip">Demos</Trans>}
      link={{ to: '/demos' }}
    />
  );
}
