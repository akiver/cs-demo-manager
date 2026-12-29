import { Game, type WeaponName } from 'csdm/common/types/counter-strike';
import { summarizeSprays, type Spray, type SprayPoint, type SpraysSummary } from './analyze-sprays';
import { createSprayRecoilTracker, getSprayWeapon } from './spray-weapons';

// With fewer sprays, the average says more about these sprays than about the player.
const MIN_SPRAY_COUNT = 3;

// The line of the player stops at the first bullet reached by a smaller share of the sprays, because a few long sprays
// would make its end noisy.
const MIN_BULLET_SPRAY_SHARE = 0.25;

// Sprays below this many degrees of vertical recoil are ignored, because the first bullets have almost no recoil and
// the aim movements of the player are much bigger than what the weapon needs.
const MIN_SPRAY_RECOIL = 2;

export type WeaponAverageSpray = SpraysSummary & {
  game: Game;
  weaponName: WeaponName;
  weapon: SprayPoint[];
  player: SprayPoint[];
};

function getWeaponCompensation(game: Game, weaponName: WeaponName, tickrate: number, bulletCount: number) {
  const weapon = getSprayWeapon(game, weaponName);
  if (weapon === undefined) {
    return [];
  }

  const recoilTracker = createSprayRecoilTracker(weapon, tickrate);
  const points: SprayPoint[] = [];
  for (let index = 0; index < bulletCount; index++) {
    const point = recoilTracker.fire({ time: index * weapon.cycleTime, recoilIndex: index });
    if (point === undefined) {
      return []; // The recoil model has no fixed pattern for this weapon.
    }

    // The recoil is positive to the left while the mouse movement is positive to the right, so cancelling it only
    // changes the sign of y.
    points.push({ x: point.x, y: -point.y });
  }

  return points;
}

// The CS:GO recoil depends on the tickrate, so the weapon uses the one that most of the sprays were fired at.
function getMostCommonTickrate(sprays: Spray[]) {
  const sprayCounts = new Map<number, number>();
  let mostCommonTickrate = 0;
  let maxSprayCount = 0;
  for (const { tickrate } of sprays) {
    const sprayCount = (sprayCounts.get(tickrate) ?? 0) + 1;
    sprayCounts.set(tickrate, sprayCount);
    if (sprayCount > maxSprayCount) {
      mostCommonTickrate = tickrate;
      maxSprayCount = sprayCount;
    }
  }

  return mostCommonTickrate;
}

function getMedian(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function hasEnoughRecoil(spray: Spray) {
  return spray.bullets.some((bullet) => Math.abs(bullet.recoil.y) >= MIN_SPRAY_RECOIL);
}

// It uses the median because a few sprays where the player flicked to another target would drag a mean away.
function getPlayerAverage(sprays: Spray[]): SprayPoint[] {
  const minSprayCount = Math.max(MIN_SPRAY_COUNT, sprays.length * MIN_BULLET_SPRAY_SHARE);
  const points: SprayPoint[] = [];
  for (let index = 0; ; index++) {
    const xs: number[] = [];
    const ys: number[] = [];
    for (const spray of sprays) {
      const bullet = spray.bullets.at(index);
      if (bullet !== undefined) {
        xs.push(bullet.compensation.x);
        ys.push(bullet.compensation.y);
      }
    }

    if (xs.length < minSprayCount) {
      return points;
    }

    points.push({ x: getMedian(xs), y: getMedian(ys) });
  }
}

export function averageSprays(sprays: Spray[]): WeaponAverageSpray[] {
  const spraysByWeapon = new Map<string, Spray[]>();
  for (const spray of sprays) {
    // A spray that doesn't start from rest can't be compared with the weapon, because it begins in the middle of the
    // recoil pattern.
    if (!spray.startsFromRest || !hasEnoughRecoil(spray)) {
      continue;
    }

    // A weapon doesn't have the same recoil in CS2 and CS:GO, so its sprays are averaged by game.
    const key = `${spray.game}-${spray.weaponName}`;
    const weaponSprays = spraysByWeapon.get(key);
    if (weaponSprays) {
      weaponSprays.push(spray);
    } else {
      spraysByWeapon.set(key, [spray]);
    }
  }

  const averages: WeaponAverageSpray[] = [];
  for (const weaponSprays of spraysByWeapon.values()) {
    if (weaponSprays.length < MIN_SPRAY_COUNT) {
      continue;
    }

    const [{ game, weaponName }] = weaponSprays;
    const tickrate = getMostCommonTickrate(weaponSprays);
    const longestSprayBulletCount = Math.max(...weaponSprays.map((spray) => spray.bullets.length));
    averages.push({
      game,
      weaponName,
      weapon: getWeaponCompensation(game, weaponName, tickrate, longestSprayBulletCount),
      player: getPlayerAverage(weaponSprays),
      ...summarizeSprays(weaponSprays),
    });
  }

  const gameOrder = [Game.CS2, Game.CS2LT, Game.CSGO];

  return averages.sort((a, b) => {
    return gameOrder.indexOf(a.game) - gameOrder.indexOf(b.game) || b.sprayCount - a.sprayCount;
  });
}
