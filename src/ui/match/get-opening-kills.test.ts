import { describe, it, expect } from 'vite-plus/test';
import type { Kill } from 'csdm/common/types/kill';
import { TeamNumber } from 'csdm/common/types/counter-strike';
import { getOpeningKills } from './get-opening-kills';

function makeKill(kill: Partial<Kill>) {
  return {
    roundNumber: 1,
    tick: 100,
    killerSteamId: 'ct-player',
    killerSide: TeamNumber.CT,
    victimSteamId: 't-player',
    victimSide: TeamNumber.T,
    isKillerControllingBot: false,
    ...kill,
  } as Kill;
}

describe('getOpeningKills', () => {
  it('should return the first kill of each round', () => {
    const firstRoundKill = makeKill({ roundNumber: 1, tick: 100 });
    const secondRoundKill = makeKill({ roundNumber: 2, tick: 300 });
    const kills = [
      firstRoundKill,
      makeKill({ roundNumber: 1, tick: 200 }),
      secondRoundKill,
      makeKill({ roundNumber: 2, tick: 400 }),
    ];

    expect(getOpeningKills(kills)).toEqual([firstRoundKill, secondRoundKill]);
  });

  it('should return a single kill when two kills happened at the same tick', () => {
    const firstKill = makeKill({ tick: 100 });
    const tradeKill = makeKill({
      tick: 100,
      killerSteamId: 't-player',
      killerSide: TeamNumber.T,
      victimSteamId: 'ct-player',
      victimSide: TeamNumber.CT,
    });

    expect(getOpeningKills([firstKill, tradeKill])).toEqual([firstKill]);
  });

  it.each([
    ['a team kill', { victimSteamId: 'ct-teammate', victimSide: TeamNumber.CT }],
    ['a suicide', { victimSteamId: 'ct-player', victimSide: TeamNumber.CT }],
    ['a death without a killer', { killerSteamId: '0', killerSide: TeamNumber.UNASSIGNED }],
    ['a kill made while controlling a bot', { isKillerControllingBot: true }],
  ])('should skip %s and return the next kill', (_, kill) => {
    const openingKill = makeKill({ tick: 200 });

    expect(getOpeningKills([makeKill({ tick: 100, ...kill }), openingKill])).toEqual([openingKill]);
  });

  it('should not return a kill for a round without a kill between opponents', () => {
    const kills = [makeKill({ victimSteamId: 'ct-player', victimSide: TeamNumber.CT })];

    expect(getOpeningKills(kills)).toEqual([]);
  });
});
