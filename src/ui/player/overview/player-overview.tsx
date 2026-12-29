import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Content } from 'csdm/ui/components/content';
import { Section } from 'csdm/ui/components/section';
import { PlayerWinRatePanel } from 'csdm/ui/player/overview/player-win-rate-panel';
import { PlayerMultiKillsPanel } from 'csdm/ui/player/overview/player-multi-kills-panel';
import { PlayerLastMatches } from 'csdm/ui/player/overview/player-last-matches';
import { PlayerObjectivesPanel } from './player-objectives-panel';
import { MatchmakingPanel } from './matchmaking-panel';
import { VacPanel } from './vac-panel';
import { KillsPanel } from 'csdm/ui/components/panels/kills-panel';
import { usePlayer } from '../use-player';
import { usePlayerComparisons } from './use-player-comparisons';
import { ComparisonCaption } from '../comparison-caption';
import { KastPanel } from 'csdm/ui/components/panels/kast-panel';
import { AverageTimeToDamagePanel, AverageTimeToKillPanel } from 'csdm/ui/components/panels/time-to-damage-panels';
import { HltvRating2Panel } from 'csdm/ui/components/panels/hltv-rating-2-panel';
import { HeadshotPanel } from 'csdm/ui/components/panels/headshot-panel';
import { AverageDamagesPerRoundPanel } from 'csdm/ui/components/panels/average-damages-per-round-panel';
import { RoundsPanel } from 'csdm/ui/components/panels/rounds-panel';
import { KillDeathRatioPanel } from 'csdm/ui/components/panels/kill-death-ratio-panel';
import { AverageKillsPerRoundPanel } from 'csdm/ui/components/panels/average-kills-per-round-panel';
import { AverageDeathsPerRoundPanel } from 'csdm/ui/components/panels/average-deaths-per-round-panel';
import { PlayerClutches } from 'csdm/ui/player/overview/player-clutches';
import { PlayerCommentInput } from './player-comment-input';
import { UtilityDamagePanel } from 'csdm/ui/components/panels/utility-damage-panel';
import { PlayerUtilitiesPanel } from './player-utilities-panel';
import { OpeningDuelsPanel } from 'csdm/ui/components/panels/opening-duels-panel';
import { PlayerWeaponInspections } from './player-weapon-inspections';

export function PlayerOverview() {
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
    averageBlindTime,
    averageEnemiesFlashed,
    averageHeGrenadeDamage,
    averageSmokesThrownPerMatch,
    averageTimeToDamage,
    averageTimeToKill,
  } = usePlayer();
  const comparisons = usePlayerComparisons();

  return (
    <Content>
      <div className="@container flex flex-col gap-y-16">
        <Section title={<Trans context="Stats group">Performance</Trans>} caption={<ComparisonCaption />}>
          <div className="grid grid-cols-2 gap-8 @[900px]:grid-cols-5">
            <KillDeathRatioPanel
              killDeathRatio={killDeathRatio}
              killCount={killCount}
              deathCount={deathCount}
              assistCount={assistCount}
              comparison={comparisons.killDeathRatio}
            />
            <AverageKillsPerRoundPanel
              averageKillsPerRound={averageKillsPerRound}
              comparison={comparisons.averageKillsPerRound}
            />
            <AverageDeathsPerRoundPanel
              averageDeathsPerRound={averageDeathsPerRound}
              comparison={comparisons.averageDeathsPerRound}
            />
            <HltvRating2Panel hltvRating2={hltvRating2} comparison={comparisons.hltvRating2} />
            <KastPanel kast={kast} comparison={comparisons.kast} />
            <AverageDamagesPerRoundPanel
              averageDamagePerRound={averageDamagePerRound}
              comparison={comparisons.averageDamagePerRound}
            />
            <UtilityDamagePanel
              averageUtilityDamagePerRound={averageUtilityDamagePerRound}
              utilityDamage={utilityDamage}
              comparison={comparisons.averageUtilityDamagePerRound}
            />
            <HeadshotPanel
              headshotPercentage={headshotPercentage}
              headshotCount={headshotCount}
              comparison={comparisons.headshotPercentage}
            />
            <AverageTimeToDamagePanel milliseconds={averageTimeToDamage} comparison={comparisons.averageTimeToDamage} />
            <AverageTimeToKillPanel milliseconds={averageTimeToKill} comparison={comparisons.averageTimeToKill} />
          </div>
        </Section>
        <Section title={<Trans context="Stats group">Matches</Trans>}>
          <div className="flex flex-wrap gap-8">
            <PlayerWinRatePanel comparison={comparisons.winRate} />
            <RoundsPanel roundCount={roundCount} roundCountAsCt={roundCountAsCt} roundCountAsT={roundCountAsT} />
            <div className="grid min-w-0 flex-1 basis-[500px]">
              <PlayerLastMatches />
            </div>
          </div>
        </Section>
        <div className="flex flex-wrap gap-x-24 gap-y-16 *:grow">
          <Section title={<Trans context="Stats group">Kills and duels</Trans>}>
            <div className="flex grow flex-wrap gap-8 *:grow">
              <OpeningDuelsPanel stats={openingDuelsStats} />
              <PlayerMultiKillsPanel />
              <div className="flex flex-col gap-y-8 *:grow">
                <KillsPanel collateralKillCount={collateralKillCount} wallbangKillCount={wallbangKillCount} />
                <PlayerWeaponInspections />
              </div>
            </div>
          </Section>
          <Section title={<Trans context="Stats group">Utility and objectives</Trans>}>
            <div className="flex grow flex-wrap gap-8 *:grow">
              <PlayerUtilitiesPanel
                averageBlindTime={averageBlindTime}
                averageEnemiesFlashed={averageEnemiesFlashed}
                averageHeGrenadeDamage={averageHeGrenadeDamage}
                averageSmokesThrownPerMatch={averageSmokesThrownPerMatch}
              />
              <PlayerObjectivesPanel />
            </div>
          </Section>
        </div>
        <PlayerClutches />
        <div className="flex flex-wrap gap-x-24 gap-y-16">
          <Section title={<Trans context="Stats group">Account</Trans>}>
            <div className="flex grow flex-wrap gap-8">
              <MatchmakingPanel />
              <VacPanel />
            </div>
          </Section>
          <div className="grid min-w-0 flex-1 basis-[300px]">
            <Section title={<Trans>Comment</Trans>}>
              <div className="min-h-[128px] max-w-[512px] grow">
                <PlayerCommentInput />
              </div>
            </Section>
          </div>
        </div>
      </div>
    </Content>
  );
}
