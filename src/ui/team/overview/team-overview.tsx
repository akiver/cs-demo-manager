import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Content } from 'csdm/ui/components/content';
import { Section } from 'csdm/ui/components/section';
import { TeamWinRatePanel } from 'csdm/ui/team/overview/team-win-rate-panel';
import { KillsPanel } from 'csdm/ui/components/panels/kills-panel';
import { useTeam } from '../use-team';
import { KastPanel } from 'csdm/ui/components/panels/kast-panel';
import { HltvRating2Panel } from 'csdm/ui/components/panels/hltv-rating-2-panel';
import { HeadshotPanel } from 'csdm/ui/components/panels/headshot-panel';
import { AverageDamagesPerRoundPanel } from 'csdm/ui/components/panels/average-damages-per-round-panel';
import { RoundsPanel } from 'csdm/ui/components/panels/rounds-panel';
import { KillDeathRatioPanel } from 'csdm/ui/components/panels/kill-death-ratio-panel';
import { AverageKillsPerRoundPanel } from 'csdm/ui/components/panels/average-kills-per-round-panel';
import { AverageDeathsPerRoundPanel } from 'csdm/ui/components/panels/average-deaths-per-round-panel';
import { UtilityDamagePanel } from 'csdm/ui/components/panels/utility-damage-panel';
import { OpeningDuelsPanel } from 'csdm/ui/components/panels/opening-duels-panel';
import { TeamLastMatches } from './team-last-matches';
import { TeamClutches } from './team-clutches';
import { TeamMultiKillsPanel } from './team-multi-kills-panel';
import { TeamObjectivesPanel } from './team-objectives-panel';

export function TeamOverview() {
  const {
    killDeathRatio,
    killCount,
    deathCount,
    assistCount,
    wallbangKillCount,
    collateralKillCount,
    kast,
    hltvRating2,
    headshotCount,
    headshotPercentage,
    averageKillsPerRound,
    averageDeathsPerRound,
    averageDamagePerRound,
    averageUtilityDamagePerRound,
    utilityDamage,
    openingDuelsStats,
    roundCount,
    roundCountAsCt,
    roundCountAsT,
  } = useTeam();

  return (
    <Content>
      <div className="@container flex flex-col gap-y-16">
        <Section title={<Trans context="Stats group">Performance</Trans>}>
          <div className="grid grid-cols-2 gap-8 @[900px]:grid-cols-4">
            <KillDeathRatioPanel
              killDeathRatio={killDeathRatio}
              killCount={killCount}
              deathCount={deathCount}
              assistCount={assistCount}
            />
            <AverageKillsPerRoundPanel averageKillsPerRound={averageKillsPerRound} />
            <AverageDeathsPerRoundPanel averageDeathsPerRound={averageDeathsPerRound} />
            <HeadshotPanel headshotPercentage={headshotPercentage} headshotCount={headshotCount} />
            <HltvRating2Panel hltvRating2={hltvRating2} />
            <KastPanel kast={kast} />
            <AverageDamagesPerRoundPanel averageDamagePerRound={averageDamagePerRound} />
            <UtilityDamagePanel
              averageUtilityDamagePerRound={averageUtilityDamagePerRound}
              utilityDamage={utilityDamage}
            />
          </div>
        </Section>
        <Section title={<Trans context="Stats group">Matches</Trans>}>
          <div className="flex flex-wrap gap-8">
            <TeamWinRatePanel />
            <RoundsPanel roundCount={roundCount} roundCountAsCt={roundCountAsCt} roundCountAsT={roundCountAsT} />
            <div className="grid min-w-0 flex-1 basis-[500px]">
              <TeamLastMatches />
            </div>
          </div>
        </Section>
        <Section title={<Trans context="Stats group">Kills and objectives</Trans>}>
          <div className="flex flex-wrap gap-8 *:grow">
            <OpeningDuelsPanel stats={openingDuelsStats} />
            <TeamMultiKillsPanel />
            <KillsPanel collateralKillCount={collateralKillCount} wallbangKillCount={wallbangKillCount} />
            <TeamObjectivesPanel />
          </div>
        </Section>
        <TeamClutches />
      </div>
    </Content>
  );
}
