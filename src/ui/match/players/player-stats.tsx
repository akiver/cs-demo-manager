import React from 'react';
import { Plural, Trans } from '@lingui/react/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { AverageDamagesPerRoundPanel } from 'csdm/ui/components/panels/average-damages-per-round-panel';
import { AverageDeathsPerRoundPanel } from 'csdm/ui/components/panels/average-deaths-per-round-panel';
import { AverageKillsPerRoundPanel } from 'csdm/ui/components/panels/average-kills-per-round-panel';
import { HeadshotPanel } from 'csdm/ui/components/panels/headshot-panel';
import { HltvRating2Panel } from 'csdm/ui/components/panels/hltv-rating-2-panel';
import { KastPanel } from 'csdm/ui/components/panels/kast-panel';
import { KillDeathRatioPanel } from 'csdm/ui/components/panels/kill-death-ratio-panel';
import { AverageTimeToDamagePanel, AverageTimeToKillPanel } from 'csdm/ui/components/panels/time-to-damage-panels';
import { Section } from 'csdm/ui/components/section';
import { WeaponsTable } from './weapons-table';
import { useMatchComparisons } from './use-match-comparisons';
import { OpeningDuelsPanel, TradesPanel, SpecialKillsPanel, UtilityDamagePanel } from './player-stats-panels';

type Props = {
  match: Match;
  player: MatchPlayer;
};

export function PlayerHeadlineStats({ match, player }: Props) {
  const comparisons = useMatchComparisons(match, player);

  return (
    <div className="grid grid-cols-2 gap-8 @[900px]:grid-cols-5">
      <KillDeathRatioPanel
        killDeathRatio={player.killDeathRatio}
        killCount={player.killCount}
        deathCount={player.deathCount}
        assistCount={player.assistCount}
        comparison={comparisons.killDeathRatio}
      />
      <AverageKillsPerRoundPanel
        averageKillsPerRound={player.averageKillsPerRound}
        comparison={comparisons.averageKillsPerRound}
      />
      <AverageDeathsPerRoundPanel
        averageDeathsPerRound={player.averageDeathsPerRound}
        comparison={comparisons.averageDeathsPerRound}
      />
      <HltvRating2Panel hltvRating2={player.hltvRating2} comparison={comparisons.hltvRating2} />
      <KastPanel kast={player.kast} comparison={comparisons.kast} />
      <AverageDamagesPerRoundPanel
        averageDamagePerRound={player.averageDamagePerRound}
        comparison={comparisons.averageDamagePerRound}
      />
      <UtilityDamagePanel player={player} comparison={comparisons.utilityDamage} />
      <HeadshotPanel
        headshotPercentage={player.headshotPercentage}
        headshotCount={player.headshotCount}
        comparison={comparisons.headshotPercentage}
      />
      <AverageTimeToDamagePanel
        milliseconds={player.averageTimeToDamage}
        comparison={comparisons.averageTimeToDamage}
      />
      <AverageTimeToKillPanel milliseconds={player.averageTimeToKill} comparison={comparisons.averageTimeToKill} />
    </div>
  );
}

function WeaponInspections({ player }: { player: MatchPlayer }) {
  const { inspectWeaponCount, deathWhileInspectingWeaponCount } = player;
  if (inspectWeaponCount === 0) {
    return null;
  }

  return (
    <div className="flex gap-x-4 text-caption text-gray-700">
      <p className="selectable">
        <Plural value={inspectWeaponCount} one="# inspection" other="# inspections" />
      </p>
      {deathWhileInspectingWeaponCount > 0 && (
        <>
          <span aria-hidden={true}>·</span>
          <p className="selectable">
            <Plural
              value={deathWhileInspectingWeaponCount}
              one="# death while inspecting"
              other="# deaths while inspecting"
            />
          </p>
        </>
      )}
    </div>
  );
}

export function PlayerStats({ player }: { player: MatchPlayer }) {
  return (
    <div className="flex w-0 min-w-full flex-wrap gap-8 *:flex-1 *:basis-[220px]">
      <OpeningDuelsPanel player={player} />
      <TradesPanel player={player} />
      <SpecialKillsPanel player={player} />
    </div>
  );
}

export function PlayerWeapons({ match, player }: Props) {
  return (
    <Section title={<Trans context="Stats group">Weapons</Trans>} caption={<WeaponInspections player={player} />}>
      <div className="overflow-x-auto rounded-4 border border-gray-300 bg-gray-75 p-8">
        <WeaponsTable match={match} player={player} />
      </div>
    </Section>
  );
}
