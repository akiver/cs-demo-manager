import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { buildPlayerPath, RoutePath } from 'csdm/ui/routes-paths';
import { useCurrentPlayerSteamId } from './use-current-player-steam-id';

export function PlayerTabs() {
  const steamId = useCurrentPlayerSteamId();
  const playerPath = buildPlayerPath(steamId);

  return (
    <TabLinks>
      <TabLink url={playerPath}>
        <Trans context="Tab link">Overview</Trans>
      </TabLink>
      <TabLink url={`${playerPath}/${RoutePath.PlayerCharts}`}>
        <Trans context="Tab link">Graphs</Trans>
      </TabLink>
      <TabLink url={`${playerPath}/${RoutePath.PlayerMaps}`}>
        <Trans context="Tab link">Maps</Trans>
      </TabLink>
      <TabLink url={`${playerPath}/${RoutePath.PlayerHeatmap}`}>
        <Trans context="Tab link">Heatmap</Trans>
      </TabLink>
      <TabLink url={`${playerPath}/${RoutePath.PlayerAim}`}>
        <Trans context="Tab link">Aim</Trans>
      </TabLink>
      <TabLink url={`${playerPath}/${RoutePath.PlayerRank}`}>
        <Trans context="Tab link">Rank</Trans>
      </TabLink>
      <TabLink url={`${playerPath}/${RoutePath.PlayerMatches}`}>
        <Trans context="Tab link">Matches</Trans>
      </TabLink>
    </TabLinks>
  );
}
