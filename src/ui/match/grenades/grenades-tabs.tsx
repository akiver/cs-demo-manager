import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { buildMatchPath, RoutePath } from 'csdm/ui/routes-paths';
import { useCurrentMatch } from '../use-current-match';

export function GrenadesTabs() {
  const match = useCurrentMatch();
  const grenadesPath = `${buildMatchPath(match.checksum)}/${RoutePath.MatchGrenades}`;

  return (
    <TabLinks>
      <TabLink url={grenadesPath}>
        <Trans context="Tab link">Stats</Trans>
      </TabLink>
      <TabLink url={`${grenadesPath}/${RoutePath.MatchGrenadesFinder}`}>
        <Trans context="Tab link grenades finder">Finder</Trans>
      </TabLink>
    </TabLinks>
  );
}
