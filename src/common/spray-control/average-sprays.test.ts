import { describe, it, expect } from 'vite-plus/test';
import { Game, WeaponName } from 'csdm/common/types/counter-strike';
import type { Spray } from './analyze-sprays';
import { averageSprays } from './average-sprays';

// The first 10 bullets of the CS2 AK-47 pattern from https://github.com/akiver/cs-spray-patterns, in degrees from the
// crosshair, x is yaw (positive = left) and y pitch (positive = up).
const ak47Pattern = [
  { x: 0, y: 0 },
  { x: -0.10852, y: 0.20998 },
  { x: 0.00145, y: 1.300936 },
  { x: -0.146076, y: 2.91112 },
  { x: -0.196873, y: 4.67456 },
  { x: 0.463034, y: 6.309806 },
  { x: 0.898777, y: 7.79085 },
  { x: 1.613073, y: 8.891864 },
  { x: 0.795023, y: 9.73851 },
  { x: -1.513491, y: 9.533239 },
];

type SprayOptions = {
  bulletCount: number;
  // Mouse movement of each bullet, the bullet index times this value on both axes.
  step: number;
  weaponName?: WeaponName;
  startsFromRest?: boolean;
  game?: Game;
  tickrate?: number;
};

function buildSpray({
  bulletCount,
  step,
  weaponName = WeaponName.AK47,
  startsFromRest = true,
  game = Game.CS2,
  tickrate = 64,
}: SprayOptions): Spray {
  return {
    game,
    tickrate,
    playerSteamId: '1',
    playerName: 'player',
    weaponName,
    roundNumber: 1,
    startsFromRest,
    bullets: Array.from({ length: bulletCount }, (_, index) => ({
      tick: index,
      recoil: { x: 0, y: index },
      compensation: { x: index * step, y: -index * step },
    })),
  };
}

function buildSprays(count: number, options: SprayOptions) {
  return Array.from({ length: count }, () => buildSpray(options));
}

describe('averageSprays', () => {
  it('should compute the mouse movement that cancels the weapon recoil up to the longest spray', () => {
    const [average] = averageSprays([
      buildSpray({ bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 10, step: 1 }),
    ]);

    expect(average.weapon).toHaveLength(10);
    for (const [index, point] of average.weapon.entries()) {
      expect(point.x).toBeCloseTo(ak47Pattern[index].x, 5);
      expect(point.y).toBeCloseTo(-ak47Pattern[index].y, 5);
    }
  });

  it('should use the median mouse movement of the bullets most sprays reached', () => {
    const [average] = averageSprays([
      buildSpray({ bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 6, step: 2 }),
      buildSpray({ bulletCount: 6, step: 3 }),
      buildSpray({ bulletCount: 10, step: 6 }),
    ]);

    expect(average.sprayCount).toBe(4);
    expect(average.player).toHaveLength(6);
    expect(average.player[4]).toEqual({ x: 10, y: -10 });
    expect(average.player[5]).toEqual({ x: 15, y: -15 });
  });

  it('should stop the player line at the bullets that less than a quarter of the sprays reached', () => {
    const [average] = averageSprays([
      ...buildSprays(12, { bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 7, step: 1 }),
      ...buildSprays(3, { bulletCount: 10, step: 1 }),
    ]);

    expect(average.sprayCount).toBe(16);
    expect(average.player).toHaveLength(7);
    expect(average.weapon).toHaveLength(10);
  });

  it('should ignore sprays without enough recoil to tell how the player controls it', () => {
    // The recoil of a bullet is its index in degrees, 2 degrees need 3 bullets.
    const averages = averageSprays([
      buildSpray({ bulletCount: 2, step: 9 }),
      ...buildSprays(3, { bulletCount: 3, step: 1 }),
    ]);

    expect(averages).toHaveLength(1);
    expect(averages[0].sprayCount).toBe(3);
    expect(averages[0].pullDownRatio).toBeCloseTo(1, 5);
  });

  it('should ignore weapons that do not have enough sprays', () => {
    const averages = averageSprays([
      buildSpray({ bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 5, step: 1, weaponName: WeaponName.MP9 }),
      // Enough sprays, but only 2 of them have enough recoil.
      buildSpray({ bulletCount: 5, step: 1, weaponName: WeaponName.M4A4 }),
      buildSpray({ bulletCount: 5, step: 1, weaponName: WeaponName.M4A4 }),
      buildSpray({ bulletCount: 2, step: 1, weaponName: WeaponName.M4A4 }),
    ]);

    expect(averages.map(({ weaponName }) => weaponName)).toEqual([WeaponName.AK47]);
  });

  it('should ignore sprays that did not start at the first bullet of the pattern', () => {
    const averages = averageSprays([
      ...buildSprays(3, { bulletCount: 5, step: 1 }),
      buildSpray({ bulletCount: 5, step: 3, startsFromRest: false }),
    ]);

    expect(averages).toHaveLength(1);
    expect(averages[0].sprayCount).toBe(3);
    expect(averages[0].player[4]).toEqual({ x: 4, y: -4 });
  });

  it('should average each weapon separately', () => {
    const averages = averageSprays([
      ...buildSprays(3, { bulletCount: 5, step: 1, weaponName: WeaponName.M4A4 }),
      ...buildSprays(4, { bulletCount: 5, step: 1 }),
    ]);

    expect(averages.map(({ weaponName, sprayCount }) => ({ weaponName, sprayCount }))).toEqual([
      { weaponName: WeaponName.AK47, sprayCount: 4 },
      { weaponName: WeaponName.M4A4, sprayCount: 3 },
    ]);
  });

  it('should sort the averages by game, CS2 first, then by spray count', () => {
    const averages = averageSprays([
      ...buildSprays(5, { bulletCount: 5, step: 1, game: Game.CSGO }),
      ...buildSprays(3, { bulletCount: 5, step: 1, weaponName: WeaponName.M4A4 }),
      // More sprays than the AK-47, but fewer with enough recoil.
      ...buildSprays(3, { bulletCount: 2, step: 1, weaponName: WeaponName.M4A4 }),
      ...buildSprays(4, { bulletCount: 5, step: 1 }),
    ]);

    expect(averages.map(({ game, weaponName }) => ({ game, weaponName }))).toEqual([
      { game: Game.CS2, weaponName: WeaponName.AK47 },
      { game: Game.CS2, weaponName: WeaponName.M4A4 },
      { game: Game.CSGO, weaponName: WeaponName.AK47 },
    ]);
  });

  it('should average a weapon separately for each game', () => {
    const averages = averageSprays([
      ...buildSprays(3, { bulletCount: 5, step: 1 }),
      ...buildSprays(4, { bulletCount: 5, step: 3, game: Game.CSGO }),
    ]);

    expect(averages.map(({ game, weaponName, sprayCount }) => ({ game, weaponName, sprayCount }))).toEqual([
      { game: Game.CS2, weaponName: WeaponName.AK47, sprayCount: 3 },
      { game: Game.CSGO, weaponName: WeaponName.AK47, sprayCount: 4 },
    ]);
    expect(averages[0].player[4]).toEqual({ x: 4, y: -4 });
    expect(averages[1].player[4]).toEqual({ x: 12, y: -12 });
    // The second bullet of the pattern of each game.
    expect(averages[0].weapon[1].y).toBeCloseTo(-0.20998, 5);
    expect(averages[1].weapon[1].y).toBeCloseTo(-0.395741, 5);
  });

  it('should compute the CS:GO weapon recoil at the tickrate of most sprays', () => {
    const [average] = averageSprays([
      buildSpray({ bulletCount: 10, step: 1, game: Game.CSGO, tickrate: 64 }),
      buildSpray({ bulletCount: 10, step: 1, game: Game.CSGO, tickrate: 128 }),
      buildSpray({ bulletCount: 10, step: 1, game: Game.CSGO, tickrate: 128 }),
    ]);

    expect(average.sprayCount).toBe(3);
    // The last bullet of the first 10 of the pattern at 128 tick.
    expect(average.weapon[9].x).toBeCloseTo(-1.574379, 5);
    expect(average.weapon[9].y).toBeCloseTo(-9.374841, 5);
  });
});
