import React from 'react';
import { Trans } from '@lingui/react/macro';
import { PendingIcon } from 'csdm/ui/icons/pending-icon';
import { NavigationRailLink } from './navigation-rail-link';
import { PendingAnalysesBadge } from './pending-analyses-badge';

export function AnalysesLink() {
  return (
    <NavigationRailLink
      icon={
        <div className="relative size-full">
          <PendingAnalysesBadge />
          <PendingIcon />
        </div>
      }
      tooltip={<Trans context="Tooltip">Analyses</Trans>}
      link={{ to: '/analyses' }}
    />
  );
}
