import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { useCurrentMatch } from '../use-current-match';

export function GrenadesTabs() {
  const match = useCurrentMatch();
  const params = { checksum: match.checksum };

  return (
    <TabLinks>
      <TabLink link={{ to: '/matches/$checksum/grenades', params }}>
        <Trans context="Tab link">Stats</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/grenades/finder', params }}>
        <Trans context="Tab link grenades finder">Finder</Trans>
      </TabLink>
    </TabLinks>
  );
}
