import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { MultiKillsPanel } from 'csdm/ui/components/panels/multi-kills-panel';
import { KillDeathRatioPanel } from 'csdm/ui/components/panels/kill-death-ratio-panel';
import { AverageDamagesPerRoundPanel } from 'csdm/ui/components/panels/average-damages-per-round-panel';
import { HeadshotPanel } from 'csdm/ui/components/panels/headshot-panel';
import { KastPanel } from 'csdm/ui/components/panels/kast-panel';
import { AverageTimeToDamagePanel, AverageTimeToKillPanel } from 'csdm/ui/components/panels/time-to-damage-panels';
import { ObjectivesPanel } from 'csdm/ui/components/panels/objectives-panel';
import { AverageKillsPerRoundPanel } from 'csdm/ui/components/panels/average-kills-per-round-panel';
import { AverageDeathsPerRoundPanel } from 'csdm/ui/components/panels/average-deaths-per-round-panel';
import { WeaponInspectionsPanel } from 'csdm/ui/components/panels/weapon-inspections-panel';
import { UtilitiesPanel } from './utilities-panel';
import { RatingPanel } from './rating-panel';
import {
  ClutchesWonPanel,
  OpeningDuelsPanel,
  SpecialKillsPanel,
  TradesPanel,
  UtilityDamagePanel,
} from './player-stats-panels';

type GroupProps = {
  title: ReactNode;
  children: ReactNode;
};

function Group({ title, children }: GroupProps) {
  return (
    <section className="flex flex-col gap-y-8">
      <h2 className="text-body-strong">{title}</h2>
      {children}
    </section>
  );
}

type Props = {
  match: Match;
  player: MatchPlayer;
};

export function PlayerStats({ match, player }: Props) {
  return (
    <div className="flex flex-wrap gap-x-24 gap-y-16">
      <Group title={<Trans context="Stats group">Performance</Trans>}>
        <div className="grid grid-cols-3 gap-8">
          <RatingPanel hltvRating={player.hltvRating} hltvRating2={player.hltvRating2} />
          <KastPanel kast={player.kast} />
          <AverageDamagesPerRoundPanel averageDamagePerRound={player.averageDamagePerRound} />
          <KillDeathRatioPanel killDeathRatio={player.killDeathRatio} />
          <AverageKillsPerRoundPanel averageKillsPerRound={player.averageKillsPerRound} />
          <AverageDeathsPerRoundPanel averageDeathsPerRound={player.averageDeathsPerRound} />
        </div>
      </Group>
      <Group title={<Trans context="Stats group">Aim</Trans>}>
        <div className="grid grid-cols-2 gap-8">
          <div className="row-span-2 grid">
            <HeadshotPanel
              headshotCount={player.headshotCount}
              headshotPercentage={player.headshotPercentage}
              killCount={player.killCount}
              assistCount={player.assistCount}
              deathCount={player.deathCount}
            />
          </div>
          <AverageTimeToDamagePanel milliseconds={player.averageTimeToDamage} />
          <AverageTimeToKillPanel milliseconds={player.averageTimeToKill} />
        </div>
      </Group>
      <Group title={<Trans context="Stats group">Impact</Trans>}>
        <div className="flex grow gap-8">
          <MultiKillsPanel
            oneKillCount={player.oneKillCount}
            twoKillCount={player.twoKillCount}
            threeKillCount={player.threeKillCount}
            fourKillCount={player.fourKillCount}
            fiveKillCount={player.fiveKillCount}
          />
          <OpeningDuelsPanel player={player} />
          <TradesPanel player={player} />
          <ClutchesWonPanel player={player} />
        </div>
      </Group>
      <Group title={<Trans context="Stats group">Utility & objectives</Trans>}>
        <div className="flex grow gap-8">
          <UtilitiesPanel shots={match.shots} steamId={player.steamId} />
          <UtilityDamagePanel player={player} />
          <ObjectivesPanel
            bombDefusedCount={player.bombDefusedCount}
            bombPlantedCount={player.bombPlantedCount}
            hostageRescuedCount={player.hostageRescuedCount}
          />
        </div>
      </Group>
      <Group title={<Trans context="Stats group">Other</Trans>}>
        <div className="flex grow gap-8">
          <SpecialKillsPanel player={player} />
          <WeaponInspectionsPanel
            inspectionCount={player.inspectWeaponCount}
            deathWhileInspectingCount={player.deathWhileInspectingWeaponCount}
          />
        </div>
      </Group>
    </div>
  );
}
