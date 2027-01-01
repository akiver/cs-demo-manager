import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { useCurrentTeamName } from './use-current-team-name';

export function TeamTabs() {
  const params = { name: useCurrentTeamName() };

  return (
    <TabLinks>
      <TabLink link={{ to: '/teams/$name', params }}>
        <Trans context="Tab link">Overview</Trans>
      </TabLink>
      <TabLink link={{ to: '/teams/$name/maps', params }}>
        <Trans context="Tab link">Maps</Trans>
      </TabLink>
      <TabLink link={{ to: '/teams/$name/heatmap', params }}>
        <Trans context="Tab link">Heatmap</Trans>
      </TabLink>
      <TabLink link={{ to: '/teams/$name/performance', params }}>
        <Trans context="Tab link">Performance</Trans>
      </TabLink>
      <TabLink link={{ to: '/teams/$name/matches', params }}>
        <Trans context="Tab link">Matches</Trans>
      </TabLink>
    </TabLinks>
  );
}
