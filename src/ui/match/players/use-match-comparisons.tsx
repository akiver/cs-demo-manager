import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import type { PanelComparisonProps } from 'csdm/ui/components/panel';
import { useFormatTimeToDamage } from 'csdm/ui/hooks/use-format-time-to-damage';
import { useStatFormats } from 'csdm/ui/hooks/use-stat-formats';
import { buildStatDelta } from 'csdm/ui/shared/build-stat-delta';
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

function compare(stat: Stat): PanelComparisonProps {
  const { value, average, best, isLowerBetter, round, format } = stat;

  return {
    label: <MatchAverage average={format(round(average))} />,
    delta: value === null ? undefined : buildStatDelta({ value, reference: average, isLowerBetter, round, format }),
    bar:
      value === null || best === undefined || best <= 0
        ? 'placeholder'
        : { value, reference: average, best, tooltip: <BarTooltip /> },
  };
}

export function useMatchComparisons(match: Match, player: MatchPlayer) {
  const formatTimeToDamage = useFormatTimeToDamage();
  const { integerFormat, oneDecimalFormat, twoDecimalsFormat, percentageFormat } = useStatFormats();
  const averages = getMatchStatAverages(match.players);

  const compareTime = (value: number | null, average: number | undefined) => {
    if (average === undefined) {
      return undefined;
    }

    return compare({ value, average, isLowerBetter: true, round: Math.round, format: formatTimeToDamage });
  };

  return {
    killDeathRatio: compare({ value: player.killDeathRatio, ...averages.killDeathRatio, ...twoDecimalsFormat }),
    averageKillsPerRound: compare({
      value: player.averageKillsPerRound,
      ...averages.averageKillsPerRound,
      ...twoDecimalsFormat,
    }),
    averageDeathsPerRound: compare({
      value: player.averageDeathsPerRound,
      average: averages.averageDeathsPerRound,
      isLowerBetter: true,
      ...twoDecimalsFormat,
    }),
    hltvRating2: compare({ value: player.hltvRating2, ...averages.hltvRating2, ...twoDecimalsFormat }),
    kast: compare({ value: player.kast, ...averages.kast, ...percentageFormat }),
    averageDamagePerRound: compare({
      value: player.averageDamagePerRound,
      ...averages.averageDamagePerRound,
      ...oneDecimalFormat,
    }),
    utilityDamage: compare({
      value: player.utilityDamage,
      ...averages.utilityDamage,
      ...integerFormat,
    }),
    headshotPercentage: compare({
      value: player.headshotPercentage,
      ...averages.headshotPercentage,
      ...percentageFormat,
    }),
    averageTimeToDamage: compareTime(player.averageTimeToDamage, averages.averageTimeToDamage),
    averageTimeToKill: compareTime(player.averageTimeToKill, averages.averageTimeToKill),
  };
}
