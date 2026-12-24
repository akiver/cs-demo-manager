import { describe, it, expect } from 'vite-plus/test';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { getMatchStatAverages } from './get-match-stat-averages';

function makePlayer(player: Partial<MatchPlayer>) {
  return {
    killDeathRatio: 0,
    averageKillsPerRound: 0,
    averageDeathsPerRound: 0,
    hltvRating2: 0,
    kast: 0,
    averageDamagePerRound: 0,
    utilityDamage: 0,
    killCount: 0,
    deathCount: 0,
    headshotCount: 0,
    headshotPercentage: 0,
    averageTimeToDamage: null,
    averageTimeToKill: null,
    ...player,
  } as MatchPlayer;
}

describe('getMatchStatAverages', () => {
  it('should return the mean and the best value of the players', () => {
    const players = [makePlayer({ averageDamagePerRound: 60 }), makePlayer({ averageDamagePerRound: 90 })];

    expect(getMatchStatAverages(players).averageDamagePerRound).toEqual({ average: 75, best: 90 });
  });

  it('should return the mean of the deaths per round', () => {
    const players = [makePlayer({ averageDeathsPerRound: 0.5 }), makePlayer({ averageDeathsPerRound: 0.75 })];

    expect(getMatchStatAverages(players).averageDeathsPerRound).toBe(0.625);
  });

  it('should compute the K/D from the kills and deaths of all the players', () => {
    const players = [
      makePlayer({ killCount: 18, deathCount: 4, killDeathRatio: 4.5 }),
      makePlayer({ killCount: 4, deathCount: 18, killDeathRatio: 0.22 }),
    ];

    expect(getMatchStatAverages(players).killDeathRatio).toEqual({ average: 1, best: 4.5 });
  });

  it('should return the number of kills as K/D when there are no deaths', () => {
    const players = [makePlayer({ killCount: 2, killDeathRatio: 2 }), makePlayer({})];

    expect(getMatchStatAverages(players).killDeathRatio).toEqual({ average: 2, best: 2 });
  });

  it('should compute the headshot percentage from the kills of all the players', () => {
    const players = [
      makePlayer({ killCount: 1, headshotCount: 1, headshotPercentage: 100 }),
      makePlayer({ killCount: 9, headshotCount: 1, headshotPercentage: 11.1 }),
    ];

    const { average, best } = getMatchStatAverages(players).headshotPercentage;

    expect(average).toBeCloseTo(20);
    expect(best).toBe(100);
  });

  it('should return a headshot percentage of 0 when there are no kills', () => {
    const players = [makePlayer({}), makePlayer({})];

    expect(getMatchStatAverages(players).headshotPercentage).toEqual({ average: 0, best: 0 });
  });

  it('should ignore the players without a time to damage', () => {
    const players = [
      makePlayer({ averageTimeToDamage: 400, averageTimeToKill: 600 }),
      makePlayer({ averageTimeToDamage: 800, averageTimeToKill: null }),
      makePlayer({}),
    ];

    const averages = getMatchStatAverages(players);

    expect(averages.averageTimeToDamage).toBe(600);
    expect(averages.averageTimeToKill).toBe(600);
  });

  it('should return no time to damage when no player has one', () => {
    const players = [makePlayer({}), makePlayer({})];

    const averages = getMatchStatAverages(players);

    expect(averages.averageTimeToDamage).toBeUndefined();
    expect(averages.averageTimeToKill).toBeUndefined();
  });
});
