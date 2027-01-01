import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { buildTeamPath, RoutePath } from 'csdm/ui/routes-paths';
import { useCurrentTeamName } from './use-current-team-name';

export function TeamTabs() {
  const teamName = useCurrentTeamName();
  const teamPath = buildTeamPath(teamName);

  return (
    <TabLinks>
      <TabLink url={teamPath}>
        <Trans context="Tab link">Overview</Trans>
      </TabLink>
      <TabLink url={`${teamPath}/${RoutePath.TeamMaps}`}>
        <Trans context="Tab link">Maps</Trans>
      </TabLink>
      <TabLink url={`${teamPath}/${RoutePath.TeamHeatmap}`}>
        <Trans context="Tab link">Heatmap</Trans>
      </TabLink>
      <TabLink url={`${teamPath}/${RoutePath.TeamPerformance}`}>
        <Trans context="Tab link">Performance</Trans>
      </TabLink>
      <TabLink url={`${teamPath}/${RoutePath.TeamMatches}`}>
        <Trans context="Tab link">Matches</Trans>
      </TabLink>
    </TabLinks>
  );
}
