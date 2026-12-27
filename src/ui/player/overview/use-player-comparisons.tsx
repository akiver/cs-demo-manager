import React from 'react';
import { Trans } from '@lingui/react/macro';
import type { Player } from 'csdm/common/types/player';
import type { PanelComparisonProps } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatTimeToDamage } from 'csdm/ui/hooks/use-format-time-to-damage';
import { useStatFormats } from 'csdm/ui/hooks/use-stat-formats';
import { buildStatDelta } from 'csdm/ui/shared/build-stat-delta';
import { usePlayer } from '../use-player';
import { getRecentStats, RECENT_MATCH_COUNT, type RecentStats } from './get-recent-stats';

type Options = Pick<Parameters<typeof buildStatDelta>[0], 'round' | 'format' | 'isLowerBetter'>;

function compareWithPreviousPeriod(
  value: number | null,
  previousValue: number | null | undefined,
  options: Options,
): PanelComparisonProps | undefined {
  if (previousValue === null || previousValue === undefined) {
    return undefined;
  }

  const formattedValue = options.format(options.round(previousValue));

  return {
    label: <Trans context="Panel label">Previous {formattedValue}</Trans>,
    delta: value === null ? undefined : buildStatDelta({ value, reference: previousValue, ...options }),
  };
}

function compareRecentMatches(value: number, recentValue: number, options: Options): PanelComparisonProps {
  const formattedValue = options.format(options.round(recentValue));

  return {
    label: (
      <Trans context="Panel label">
        Last {RECENT_MATCH_COUNT} matches {formattedValue}
      </Trans>
    ),
    delta: buildStatDelta({ value: recentValue, reference: value, ...options }),
  };
}

function getWinRate({ matchCount, wonMatchCount }: Player) {
  return (wonMatchCount / matchCount) * 100;
}

export function usePlayerComparisons() {
  const player = usePlayer();
  const formatTimeToDamage = useFormatTimeToDamage();
  const { oneDecimalFormat, twoDecimalsFormat, percentageFormat } = useStatFormats();
  const { previousPeriod } = player;
  const previousPlayer = previousPeriod?.player;
  const recentStats = previousPeriod === undefined ? getRecentStats(player.chartsData) : undefined;

  const compare = (stat: keyof RecentStats, options: Options) => {
    if (recentStats !== undefined) {
      return compareRecentMatches(player[stat], recentStats[stat], options);
    }

    return compareWithPreviousPeriod(player[stat], previousPlayer?.[stat], options);
  };

  const compareTime = (stat: 'averageTimeToDamage' | 'averageTimeToKill') => {
    return compareWithPreviousPeriod(player[stat], previousPlayer?.[stat], {
      isLowerBetter: true,
      round: Math.round,
      format: formatTimeToDamage,
    });
  };

  return {
    hltvRating2: compare('hltvRating2', twoDecimalsFormat),
    killDeathRatio: compare('killDeathRatio', twoDecimalsFormat),
    averageDamagePerRound: compare('averageDamagePerRound', oneDecimalFormat),
    kast: compare('kast', percentageFormat),
    averageKillsPerRound: compare('averageKillsPerRound', twoDecimalsFormat),
    averageDeathsPerRound: compare('averageDeathsPerRound', { ...twoDecimalsFormat, isLowerBetter: true }),
    averageUtilityDamagePerRound: compare('averageUtilityDamagePerRound', oneDecimalFormat),
    headshotPercentage: compare('headshotPercentage', percentageFormat),
    averageTimeToDamage: compareTime('averageTimeToDamage'),
    averageTimeToKill: compareTime('averageTimeToKill'),
    winRate: compareWithPreviousPeriod(getWinRate(player), previousPlayer && getWinRate(previousPlayer), {
      ...percentageFormat,
      round: roundNumber,
    }),
  };
}
