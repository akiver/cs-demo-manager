import { describe, it, expect } from 'vite-plus/test';
import { Game, WeaponName } from 'csdm/common/types/counter-strike';
import { analyzeSprays, summarizeSprays, type SprayAnalysisKill, type SprayAnalysisShot } from './analyze-sprays';

type Point = {
  x: number;
  y: number;
};

// The first 10 bullets of the AK-47 patterns from https://github.com/akiver/cs-spray-patterns, in degrees from the
// crosshair, x is yaw (positive = left) and y pitch (positive = up).
const cs2Ak47Pattern: Point[] = [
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

// The CS:GO pattern at 64 tick.
const csgoAk47Pattern: Point[] = [
  { x: 0, y: 0 },
  { x: -0.204522, y: 0.395741 },
  { x: 0.013559, y: 1.438658 },
  { x: -0.142253, y: 3.058895 },
  { x: -0.18724, y: 4.755507 },
  { x: 0.499512, y: 6.542389 },
  { x: 0.947043, y: 8.079049 },
  { x: 1.668815, y: 9.147571 },
  { x: 0.74523, y: 9.922194 },
  { x: -1.589128, y: 9.698222 },
];

const ak47CycleTime = 0.1;
const startTick = 1000;
const startYaw = 179;
const startPitch = 2;

type ShotsOptions = {
  bulletCount: number;
  // How much of the pattern the mouse movement cancels, 1 is all of it.
  compensationScale: number;
  pattern?: Point[];
  tickrate?: number;
  // A demo that doesn't have a frame for every tick records a shot at the tick of its next frame.
  ticksPerFrame?: number;
  // The recoil index a demo records for the first bullet of a spray: 1 in CS2 and 0 in CS:GO.
  firstRecoilIndex?: number;
};

function buildShots({
  bulletCount,
  compensationScale,
  pattern = cs2Ak47Pattern,
  tickrate = 64,
  ticksPerFrame = 1,
  firstRecoilIndex = 1,
}: ShotsOptions) {
  return Array.from({ length: bulletCount }, (_, index): SprayAnalysisShot => {
    const point = pattern[index];
    const tick = startTick + Math.ceil(index * ak47CycleTime * tickrate);

    return {
      tick: Math.ceil(tick / ticksPerFrame) * ticksPerFrame,
      roundNumber: 3,
      weaponName: WeaponName.AK47,
      weaponId: 'weapon',
      playerName: 'player',
      playerSteamId: '76561198000000001',
      // Moving the aim the opposite way of the pattern cancels it, crossing -180 to check the yaw wrap around.
      playerYaw: ((startYaw - compensationScale * point.x + 540) % 360) - 180,
      playerPitch: startPitch + compensationScale * point.y,
      recoilIndex: firstRecoilIndex + index,
      fireMode: 0,
    };
  });
}

function analyzeCs2Sprays(shots: SprayAnalysisShot[], kills: SprayAnalysisKill[] = []) {
  return analyzeSprays({ game: Game.CS2, tickrate: 64, shots, kills });
}

function buildCsgoShots(options: Partial<ShotsOptions> = {}) {
  return buildShots({
    bulletCount: 10,
    compensationScale: 0,
    pattern: csgoAk47Pattern,
    ticksPerFrame: 2,
    firstRecoilIndex: 0,
    ...options,
  });
}

function analyzeCsgoSprays(shots: SprayAnalysisShot[], tickrate = 64) {
  return analyzeSprays({ game: Game.CSGO, tickrate, shots, kills: [] });
}

describe('analyzeSprays', () => {
  it('should rebuild the recoil of a spray', () => {
    const sprays = analyzeCs2Sprays(buildShots({ bulletCount: 10, compensationScale: 0 }));

    expect(sprays).toHaveLength(1);
    const [spray] = sprays;
    expect(spray.game).toBe(Game.CS2);
    expect(spray.tickrate).toBe(64);
    expect(spray.weaponName).toBe(WeaponName.AK47);
    expect(spray.roundNumber).toBe(3);
    expect(spray.startsFromRest).toBe(true);
    expect(spray.bullets).toHaveLength(10);
    for (const [index, bullet] of spray.bullets.entries()) {
      expect(bullet.recoil.x).toBeCloseTo(-cs2Ak47Pattern[index].x, 5);
      expect(bullet.recoil.y).toBeCloseTo(cs2Ak47Pattern[index].y, 5);
      expect(bullet.compensation.x).toBeCloseTo(0, 5);
      expect(bullet.compensation.y).toBeCloseTo(0, 5);
    }
  });

  it('should measure the mouse movement since the first bullet', () => {
    const [spray] = analyzeCs2Sprays(buildShots({ bulletCount: 10, compensationScale: 1 }));

    for (const bullet of spray.bullets) {
      expect(bullet.compensation.x).toBeCloseTo(-bullet.recoil.x, 4);
      expect(bullet.compensation.y).toBeCloseTo(-bullet.recoil.y, 4);
    }
  });

  it('should ignore bursts shorter than a spray', () => {
    expect(analyzeCs2Sprays(buildShots({ bulletCount: 2, compensationScale: 0 }))).toHaveLength(0);
    expect(analyzeCs2Sprays(buildShots({ bulletCount: 3, compensationScale: 0 }))).toHaveLength(1);
  });

  it('should split sprays when the trigger was released', () => {
    const shots = buildShots({ bulletCount: 10, compensationScale: 0 });
    for (const shot of shots.slice(5)) {
      shot.tick += 64;
      shot.recoilIndex -= 4;
    }

    const sprays = analyzeCs2Sprays(shots);

    expect(sprays).toHaveLength(2);
    expect(sprays[0].bullets).toHaveLength(5);
    expect(sprays[1].bullets).toHaveLength(5);
    expect(sprays[1].bullets[0].tick).toBe(shots[5].tick);
    // The second spray started before the recoil index went back to the first bullet.
    expect(sprays[0].startsFromRest).toBe(true);
    expect(sprays[1].startsFromRest).toBe(false);
  });

  it('should rebuild a spray fired after a long pause from rest', () => {
    const firstShots = buildShots({ bulletCount: 10, compensationScale: 0 });
    const secondShots = buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
      return { ...shot, tick: shot.tick + 64 * 60 };
    });

    const sprays = analyzeCs2Sprays([...firstShots, ...secondShots]);

    expect(sprays).toHaveLength(2);
    expect(sprays[1].startsFromRest).toBe(true);
    for (const [index, bullet] of sprays[1].bullets.entries()) {
      expect(bullet.recoil.x).toBeCloseTo(sprays[0].bullets[index].recoil.x, 5);
      expect(bullet.recoil.y).toBeCloseTo(sprays[0].bullets[index].recoil.y, 5);
    }
  });

  it('should stop a spray at a kill', () => {
    const shots = buildShots({ bulletCount: 10, compensationScale: 0 });
    const kill = { killerSteamId: shots[0].playerSteamId, tick: shots[5].tick };

    const sprays = analyzeCs2Sprays(shots, [kill]);

    expect(sprays).toHaveLength(1);
    expect(sprays[0].bullets).toHaveLength(6);
  });

  it('should ignore CS2 shots without recoil index', () => {
    const shots = buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => ({ ...shot, recoilIndex: 0 }));

    expect(analyzeCs2Sprays(shots)).toHaveLength(0);
  });

  it('should ignore weapons without a fixed spray pattern', () => {
    const shots = buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
      return { ...shot, weaponName: WeaponName.Glock };
    });

    expect(analyzeCs2Sprays(shots)).toHaveLength(0);
  });

  it('should rebuild a scoped AUG spray with the scoped recoil', () => {
    const buildAugShots = (fireMode: number) => {
      return buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
        return { ...shot, weaponName: WeaponName.AUG, fireMode };
      });
    };

    const [unscopedSpray] = analyzeCs2Sprays(buildAugShots(0));
    const [scopedSpray] = analyzeCs2Sprays(buildAugShots(1));

    expect(unscopedSpray.bullets).toHaveLength(10);
    expect(scopedSpray.bullets).toHaveLength(10);
    // The scoped AUG kicks in the same directions with a magnitude of 16 instead of 24.
    expect(scopedSpray.bullets[9].recoil.y).toBeGreaterThan(1);
    expect(scopedSpray.bullets[9].recoil.y).toBeLessThan(unscopedSpray.bullets[9].recoil.y * 0.9);
  });

  it('should ignore the shots without fire mode', () => {
    for (const weaponName of [WeaponName.AK47, WeaponName.M4A1, WeaponName.AUG]) {
      const cs2Shots = buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
        return { ...shot, weaponName, fireMode: -1 };
      });
      const csgoShots = buildCsgoShots().map((shot) => ({ ...shot, weaponName, fireMode: -1 }));

      expect(analyzeCs2Sprays(cs2Shots)).toHaveLength(0);
      expect(analyzeCsgoSprays(csgoShots)).toHaveLength(0);
    }
  });

  it('should rebuild an M4A1-S spray fired without its silencer with a stronger recoil', () => {
    const buildM4a1Shots = (fireMode: number) => {
      return buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
        return { ...shot, weaponName: WeaponName.M4A1, fireMode };
      });
    };

    const [silencedSpray] = analyzeCs2Sprays(buildM4a1Shots(1));
    const [unsilencedSpray] = analyzeCs2Sprays(buildM4a1Shots(0));

    expect(silencedSpray.bullets[9].recoil.y).toBeGreaterThan(1);
    expect(unsilencedSpray.bullets[9].recoil.y).toBeGreaterThan(silencedSpray.bullets[9].recoil.y);
  });

  it('should ignore the shots fired after a Famas burst until the weapon is back at rest', () => {
    const buildFamasShots = () => {
      return buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
        return { ...shot, weaponName: WeaponName.Famas };
      });
    };
    const shots = buildFamasShots();
    for (const shot of shots.slice(4, 7)) {
      shot.fireMode = 1;
    }
    const shotsAfterRest = buildFamasShots().map((shot) => ({ ...shot, tick: shot.tick + 64 * 60 }));

    const sprays = analyzeCs2Sprays([...shots, ...shotsAfterRest]);

    expect(sprays).toHaveLength(2);
    expect(sprays[0].bullets).toHaveLength(4);
    expect(sprays[1].bullets).toHaveLength(10);
    expect(sprays[1].bullets[0].tick).toBe(shotsAfterRest[0].tick);
  });

  describe('CS:GO', () => {
    it('should rebuild the recoil of a spray from the recoil index recorded before each shot', () => {
      const sprays = analyzeCsgoSprays(buildCsgoShots());

      expect(sprays).toHaveLength(1);
      const [spray] = sprays;
      expect(spray.game).toBe(Game.CSGO);
      expect(spray.startsFromRest).toBe(true);
      expect(spray.bullets).toHaveLength(10);
      for (const [index, bullet] of spray.bullets.entries()) {
        expect(bullet.recoil.x).toBeCloseTo(-csgoAk47Pattern[index].x, 5);
        expect(bullet.recoil.y).toBeCloseTo(csgoAk47Pattern[index].y, 5);
      }
    });

    it('should rebuild the recoil at the tickrate of the match', () => {
      const [spray] = analyzeCsgoSprays(buildCsgoShots({ tickrate: 128 }), 128);

      expect(spray.tickrate).toBe(128);
      expect(spray.bullets).toHaveLength(10);
      // The second and last bullets of the pattern at 128 tick.
      expect(spray.bullets[1].recoil.x).toBeCloseTo(0.104026, 5);
      expect(spray.bullets[1].recoil.y).toBeCloseTo(0.201286, 5);
      expect(spray.bullets[9].recoil.x).toBeCloseTo(1.574379, 5);
      expect(spray.bullets[9].recoil.y).toBeCloseTo(9.374841, 5);
    });

    it('should not split a spray whose shots are recorded several ticks late', () => {
      const sprays = analyzeCsgoSprays(buildCsgoShots({ tickrate: 128, ticksPerFrame: 8 }), 128);

      expect(sprays).toHaveLength(1);
      expect(sprays[0].bullets).toHaveLength(10);
    });

    it('should detect a spray that did not start at the first bullet of the pattern', () => {
      const [spray] = analyzeCsgoSprays(buildCsgoShots({ firstRecoilIndex: 1 }));

      expect(spray.startsFromRest).toBe(false);
    });

    it('should measure the mouse movement from a pitch recorded in [0, 360[', () => {
      // The player aims above the horizon and pulls down across it.
      const shots = buildCsgoShots({ compensationScale: 1 }).map((shot) => {
        return { ...shot, playerYaw: (shot.playerYaw + 360) % 360, playerPitch: (shot.playerPitch + 356) % 360 };
      });

      const [spray] = analyzeCsgoSprays(shots);

      for (const bullet of spray.bullets) {
        expect(bullet.compensation.x).toBeCloseTo(-bullet.recoil.x, 4);
        expect(bullet.compensation.y).toBeCloseTo(-bullet.recoil.y, 4);
      }
    });

    it('should ignore the CZ75 whose recoil can only be rebuilt in CS2', () => {
      const csgoShots = buildCsgoShots().map((shot) => ({ ...shot, weaponName: WeaponName.CZ75 }));
      const cs2Shots = buildShots({ bulletCount: 10, compensationScale: 0 }).map((shot) => {
        return { ...shot, weaponName: WeaponName.CZ75 };
      });

      expect(analyzeCsgoSprays(csgoShots)).toHaveLength(0);
      expect(analyzeCs2Sprays(cs2Shots)).toHaveLength(1);
    });
  });
});

describe('summarizeSprays', () => {
  it('should summarize a perfectly controlled spray', () => {
    const summary = summarizeSprays(analyzeCs2Sprays(buildShots({ bulletCount: 10, compensationScale: 1 })));

    expect(summary.sprayCount).toBe(1);
    expect(summary.averageBulletCount).toBe(10);
    expect(summary.pullDownRatio).toBeCloseTo(1, 3);
    expect(summary.verticalControl).toBeCloseTo(1, 3);
  });

  it('should summarize a spray without compensation', () => {
    const summary = summarizeSprays(analyzeCs2Sprays(buildShots({ bulletCount: 10, compensationScale: 0 })));

    expect(summary.pullDownRatio).toBeCloseTo(0, 3);
    expect(summary.verticalControl).toBeCloseTo(0, 3);
  });

  it('should detect too much pull down', () => {
    const summary = summarizeSprays(analyzeCs2Sprays(buildShots({ bulletCount: 10, compensationScale: 1.5 })));

    expect(summary.pullDownRatio).toBeCloseTo(1.5, 3);
    expect(summary.verticalControl).toBeCloseTo(0.5, 3);
  });

  it('should summarize a perfectly controlled CS:GO spray', () => {
    const summary = summarizeSprays(analyzeCsgoSprays(buildCsgoShots({ compensationScale: 1 })));

    expect(summary.pullDownRatio).toBeCloseTo(1, 3);
    expect(summary.verticalControl).toBeCloseTo(1, 3);
  });

  it('should return zeros without sprays', () => {
    expect(summarizeSprays([])).toEqual({
      sprayCount: 0,
      averageBulletCount: 0,
      pullDownRatio: 0,
      verticalControl: 0,
    });
  });
});
