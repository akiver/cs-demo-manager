import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { useCurrentPlayerSteamId } from './use-current-player-steam-id';

export function PlayerTabs() {
  const params = { steamId: useCurrentPlayerSteamId() };

  return (
    <TabLinks>
      <TabLink link={{ to: '/players/$steamId', params }}>
        <Trans context="Tab link">Overview</Trans>
      </TabLink>
      <TabLink link={{ to: '/players/$steamId/charts', params }}>
        <Trans context="Tab link">Graphs</Trans>
      </TabLink>
      <TabLink link={{ to: '/players/$steamId/maps', params }}>
        <Trans context="Tab link">Maps</Trans>
      </TabLink>
      <TabLink link={{ to: '/players/$steamId/heatmap', params }}>
        <Trans context="Tab link">Heatmap</Trans>
      </TabLink>
      <TabLink link={{ to: '/players/$steamId/aim', params }}>
        <Trans context="Tab link">Aim</Trans>
      </TabLink>
      <TabLink link={{ to: '/players/$steamId/rank', params }}>
        <Trans context="Tab link">Rank</Trans>
      </TabLink>
      <TabLink link={{ to: '/players/$steamId/matches', params }}>
        <Trans context="Tab link">Matches</Trans>
      </TabLink>
    </TabLinks>
  );
}
