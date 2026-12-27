import type { PlayerChartsData } from 'csdm/common/types/charts/player-charts-data';
import type { Player } from 'csdm/common/types/player';
import { getMean } from 'csdm/common/math/get-mean';
import { sumBy } from 'csdm/common/math/sum-by';

export const RECENT_MATCH_COUNT = 10;

export type RecentStats = Pick<
  Player,
  | 'killDeathRatio'
  | 'hltvRating2'
  | 'averageDamagePerRound'
  | 'kast'
  | 'averageKillsPerRound'
  | 'averageDeathsPerRound'
  | 'averageUtilityDamagePerRound'
  | 'headshotPercentage'
>;

// The stats are computed like the ones of the profile (see fetchPlayer), otherwise they would not be comparable.
export function getRecentStats(matches: PlayerChartsData[]): RecentStats | undefined {
  // With fewer matches, the recent ones are all the matches of the profile.
  if (matches.length <= RECENT_MATCH_COUNT) {
    return undefined;
  }

  const recentMatches = matches.slice(-RECENT_MATCH_COUNT);
  const getAverage = (getValue: (match: PlayerChartsData) => number) => getMean(recentMatches.map(getValue)) ?? 0;
  const deathCount = sumBy(recentMatches, (match) => match.deathCount);

  return {
    killDeathRatio: deathCount === 0 ? 0 : sumBy(recentMatches, (match) => match.killCount) / deathCount,
    hltvRating2: getAverage((match) => match.hltvRating2),
    averageDamagePerRound: getAverage((match) => match.averageDamagePerRound),
    kast: getAverage((match) => match.kast),
    averageKillsPerRound: getAverage((match) => match.averageKillsPerRound),
    averageDeathsPerRound: getAverage((match) => match.averageDeathsPerRound),
    averageUtilityDamagePerRound: getAverage((match) => match.averageUtilityDamagePerRound),
    headshotPercentage: getAverage((match) => match.headshotPercentage),
  };
}
