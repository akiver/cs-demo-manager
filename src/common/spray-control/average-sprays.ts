import { Game, type WeaponName } from 'csdm/common/types/counter-strike';
import { summarizeSprays, type Spray, type SprayPoint, type SpraysSummary } from './analyze-sprays';
import { createSprayRecoilTracker, getSprayWeapon } from './spray-weapons';

// A bullet of the average spray needs this many sprays that reached it, so that a few long sprays don't make the end
// of the line noisy.
const MIN_SPRAY_COUNT_PER_BULLET = 3;

export type WeaponAverageSpray = SpraysSummary & {
  game: Game;
  weaponName: WeaponName;
  // The mouse movement since the first bullet that cancels the recoil of the weapon, bullet by bullet.
  weapon: SprayPoint[];
  // The median mouse movement since the first bullet of the players' sprays, bullet by bullet.
  player: SprayPoint[];
};

// The mouse movement that cancels the recoil of a spray fired from rest with the trigger held.
function getWeaponCompensation(game: Game, weaponName: WeaponName, tickrate: number, bulletCount: number) {
  const weapon = getSprayWeapon(game, weaponName);
  if (weapon === undefined) {
    return [];
  }

  const recoilTracker = createSprayRecoilTracker(weapon, tickrate);
  const points: SprayPoint[] = [];
  for (let index = 0; index < bulletCount; index++) {
    // Where the bullet lands from the crosshair, with x positive to the left and y positive up. The mouse movement
    // that cancels it is the opposite point, which keeps the same x here since x is positive to the right.
    const point = recoilTracker.fire({ time: index * weapon.cycleTime, recoilIndex: index });
    if (point === undefined) {
      return []; // The recoil model has no fixed pattern for this weapon.
    }

    points.push({ x: point.x, y: -point.y });
  }

  return points;
}

// The CS:GO recoil depends on the tickrate, the weapon is compared with the sprays at the tickrate of most of them.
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

// The median of each bullet, a few sprays where the player flicked to another target would drag a mean away.
function getPlayerAverage(sprays: Spray[]): SprayPoint[] {
  const minSprayCount = Math.min(MIN_SPRAY_COUNT_PER_BULLET, sprays.length);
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

// Averages the sprays of each weapon of each game bullet by bullet, a weapon doesn't have the same recoil in CS2 and
// CS:GO. Only the sprays that started at the first bullet of the recoil pattern are used, the others don't follow the
// weapon pattern from its start.
export function averageSprays(sprays: Spray[]): WeaponAverageSpray[] {
  const spraysByWeapon = new Map<string, Spray[]>();
  for (const spray of sprays) {
    if (!spray.startsFromRest) {
      continue;
    }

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
