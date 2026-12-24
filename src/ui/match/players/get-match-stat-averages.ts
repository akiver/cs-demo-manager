import type { MatchPlayer } from 'csdm/common/types/match-player';
import { getMean } from 'csdm/common/math/get-mean';

type StatAverage = {
  average: number;
  best: number;
};

export type MatchStatAverages = {
  killDeathRatio: StatAverage;
  averageKillsPerRound: StatAverage;
  hltvRating2: StatAverage;
  kast: StatAverage;
  averageDamagePerRound: StatAverage;
  utilityDamage: StatAverage;
  headshotPercentage: StatAverage;
  // These stats have no best value because they have no bar. A lower value is better for them, while a longer bar would
  // read as better.
  averageDeathsPerRound: number;
  averageTimeToDamage: number | undefined;
  averageTimeToKill: number | undefined;
};

function getStatAverage(players: MatchPlayer[], getValue: (player: MatchPlayer) => number): StatAverage {
  const values = players.map(getValue);

  return {
    average: getMean(values) ?? 0,
    best: Math.max(0, ...values),
  };
}

export function getMatchStatAverages(players: MatchPlayer[]): MatchStatAverages {
  const killCount = players.reduce((total, player) => total + player.killCount, 0);
  const deathCount = players.reduce((total, player) => total + player.deathCount, 0);
  const headshotCount = players.reduce((total, player) => total + player.headshotCount, 0);

  return {
    killDeathRatio: {
      // A mean of the ratios would be pulled up by the highest ones, so use the kills and deaths of all the players.
      average: killCount / Math.max(1, deathCount),
      best: Math.max(0, ...players.map((player) => player.killDeathRatio)),
    },
    averageDeathsPerRound: getMean(players.map((player) => player.averageDeathsPerRound)) ?? 0,
    averageKillsPerRound: getStatAverage(players, (player) => player.averageKillsPerRound),
    hltvRating2: getStatAverage(players, (player) => player.hltvRating2),
    kast: getStatAverage(players, (player) => player.kast),
    averageDamagePerRound: getStatAverage(players, (player) => player.averageDamagePerRound),
    utilityDamage: getStatAverage(players, (player) => player.utilityDamage),
    headshotPercentage: {
      // Use the kills of all the players so that a player with a single headshot kill doesn't weigh like the others.
      average: killCount === 0 ? 0 : (headshotCount / killCount) * 100,
      best: Math.max(0, ...players.map((player) => player.headshotPercentage)),
    },
    // A player has no time when the demo was analyzed without the map geometry, so only the others count.
    averageTimeToDamage: getMean(players.flatMap((player) => player.averageTimeToDamage ?? [])),
    averageTimeToKill: getMean(players.flatMap((player) => player.averageTimeToKill ?? [])),
  };
}
