import React from 'react';
import { Outlet } from 'react-router';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { buildMatchPath, RoutePath } from 'csdm/ui/routes-paths';
import { useCurrentMatch } from '../use-current-match';

export function MatchDuels() {
  const match = useCurrentMatch();
  const duelsPath = `${buildMatchPath(match.checksum)}/${RoutePath.MatchDuels}`;

  return (
    <>
      <TabLinks>
        <TabLink url={duelsPath}>
          <Trans context="Tab link">Duels matrix</Trans>
        </TabLink>
        <TabLink url={`${duelsPath}/${RoutePath.MatchOpeningDuelsStats}`}>
          <Trans context="Tab link">Opening duels stats</Trans>
        </TabLink>
        <TabLink url={`${duelsPath}/${RoutePath.MatchOpeningDuelsMap}`}>
          <Trans context="Tab link ">Opening duels map</Trans>
        </TabLink>
      </TabLinks>
      <Outlet />
    </>
  );
}
