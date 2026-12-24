import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import type { PanelComparisonProps, PanelDeltaProps } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatTimeToDamage } from 'csdm/ui/hooks/use-format-time-to-damage';
import { getMatchStatAverages } from './get-match-stat-averages';

function MatchAverage({ average }: { average: ReactNode }) {
  return <Trans context="Panel label">Match avg {average}</Trans>;
}

function BarTooltip() {
  return (
    <>
      <p>
        <Trans>A full bar is the best value of the match.</Trans>
      </p>
      <p>
        <Trans>The mark is the average of the match.</Trans>
      </p>
    </>
  );
}

type Stat = {
  value: number | null;
  average: number;
  best?: number;
  isLowerBetter?: boolean;
  round: (value: number) => number;
  format: (roundedValue: number) => string;
};

function buildDelta({ value, average, isLowerBetter = false, round, format }: Stat): PanelDeltaProps | undefined {
  if (value === null) {
    return undefined;
  }

  const difference = round(round(value) - round(average));
  if (difference === 0) {
    return { text: format(0), trend: 'same' };
  }

  const isBetter = isLowerBetter ? difference < 0 : difference > 0;

  return {
    text: `${difference > 0 ? '+' : '−'}${format(Math.abs(difference))}`,
    trend: isBetter ? 'better' : 'worse',
  };
}

function compare(stat: Stat): PanelComparisonProps {
  const { value, average, best, round, format } = stat;

  return {
    label: <MatchAverage average={format(round(average))} />,
    delta: buildDelta(stat),
    bar:
      value === null || best === undefined ? undefined : { value, reference: average, best, tooltip: <BarTooltip /> },
  };
}

const twoDecimals = {
  round: (value: number) => roundNumber(value, 2),
  format: (value: number) => value.toFixed(2),
};

const percentage = {
  round: (value: number) => roundNumber(value, 1),
  format: (value: number) => `${value}%`,
};

export function useMatchComparisons(match: Match, player: MatchPlayer) {
  const formatTimeToDamage = useFormatTimeToDamage();
  const averages = getMatchStatAverages(match.players);

  const compareTime = (value: number | null, average: number | undefined) => {
    if (average === undefined) {
      return undefined;
    }

    return compare({ value, average, isLowerBetter: true, round: Math.round, format: formatTimeToDamage });
  };

  return {
    killDeathRatio: compare({ value: player.killDeathRatio, ...averages.killDeathRatio, ...twoDecimals }),
    averageKillsPerRound: compare({
      value: player.averageKillsPerRound,
      ...averages.averageKillsPerRound,
      ...twoDecimals,
    }),
    averageDeathsPerRound: compare({
      value: player.averageDeathsPerRound,
      average: averages.averageDeathsPerRound,
      isLowerBetter: true,
      ...twoDecimals,
    }),
    hltvRating2: compare({ value: player.hltvRating2, ...averages.hltvRating2, ...twoDecimals }),
    kast: compare({ value: player.kast, ...averages.kast, ...percentage }),
    averageDamagePerRound: compare({
      value: player.averageDamagePerRound,
      ...averages.averageDamagePerRound,
      round: (value) => roundNumber(value, 1),
      format: String,
    }),
    utilityDamage: compare({
      value: player.utilityDamage,
      ...averages.utilityDamage,
      round: (value) => roundNumber(value),
      format: String,
    }),
    headshotPercentage: compare({
      value: player.headshotPercentage,
      ...averages.headshotPercentage,
      ...percentage,
    }),
    averageTimeToDamage: compareTime(player.averageTimeToDamage, averages.averageTimeToDamage),
    averageTimeToKill: compareTime(player.averageTimeToKill, averages.averageTimeToKill),
  };
}
