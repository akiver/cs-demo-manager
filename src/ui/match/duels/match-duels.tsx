import React from 'react';
import { Outlet } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { useCurrentMatch } from '../use-current-match';

export function MatchDuels() {
  const match = useCurrentMatch();
  const params = { checksum: match.checksum };

  return (
    <>
      <TabLinks>
        <TabLink link={{ to: '/matches/$checksum/duels', params }}>
          <Trans context="Tab link">Duels matrix</Trans>
        </TabLink>
        <TabLink link={{ to: '/matches/$checksum/duels/opening-duels-stats', params }}>
          <Trans context="Tab link">Opening duels stats</Trans>
        </TabLink>
        <TabLink link={{ to: '/matches/$checksum/duels/opening-duels-map', params }}>
          <Trans context="Tab link ">Opening duels map</Trans>
        </TabLink>
      </TabLinks>
      <Outlet />
    </>
  );
}
