import { Game, type WeaponName } from 'csdm/common/types/counter-strike';
import { getAngleDelta } from 'csdm/common/math/get-angle-delta';
import type { FireMode, Point } from '@akiver/cs-spray-patterns';
import { createSprayRecoilTracker, getSprayWeapon } from './spray-weapons';

// Degrees from where the first bullet of the spray was aimed, as seen on screen. x positive is right, y positive is up.
export type SprayPoint = {
  x: number;
  y: number;
};

type SprayBullet = {
  tick: number;
  // Where the bullet would have gone if the player didn't move the mouse since the first bullet.
  recoil: SprayPoint;
  // The mouse movement since the first bullet.
  compensation: SprayPoint;
};

export type SprayAnalysisShot = {
  tick: number;
  roundNumber: number;
  weaponName: WeaponName;
  weaponId: string;
  playerName: string;
  playerSteamId: string;
  playerYaw: number;
  playerPitch: number;
  // As the demo recorded it, after the shot in CS2 (1 for the first bullet of a spray), before it in CS:GO (0).
  recoilIndex: number;
  // 1 when the silencer is on, the weapon fires in bursts or the player is scoped, 0 otherwise, -1 when unknown.
  fireMode: number;
};

export type SprayAnalysisKill = {
  killerSteamId: string;
  tick: number;
};

export type SprayAnalysisMatch = {
  game: Game;
  tickrate: number;
  shots: SprayAnalysisShot[];
  kills: SprayAnalysisKill[];
};

export type Spray = {
  game: Game;
  tickrate: number;
  playerSteamId: string;
  playerName: string;
  weaponName: WeaponName;
  roundNumber: number;
  // The weapon had no recoil left when the spray started, so its bullets follow the recoil pattern from the first entry
  startsFromRest: boolean;
  bullets: SprayBullet[];
};

// A spray is at least this many bullets fired without releasing the trigger.
const MIN_BULLET_COUNT = 3;
const RECOIL_INDEX_TOLERANCE = 0.01;
// The recoil of a weapon is long gone after this many seconds without firing.
const RECOIL_REST_SECONDS = 2;
// A CS:GO demo has at least this many frames per second.
const CSGO_MIN_FRAMERATE = 16;

type FiredShot = {
  shot: SprayAnalysisShot;
  // The recoil index of the weapon before the shot.
  recoilIndex: number;
  // Where the bullet went from where the player aimed.
  point: Point;
};

// A CS2 demo records the recoil index after the shot incremented it, a CS:GO one before.
function getRecoilIndexBeforeShot(game: Game, shot: SprayAnalysisShot) {
  return game === Game.CSGO ? shot.recoilIndex : shot.recoilIndex - 1;
}

function getFireMode(shot: SprayAnalysisShot): FireMode | undefined {
  return shot.fireMode === 0 || shot.fireMode === 1 ? shot.fireMode : undefined;
}

// How many ticks after a shot the demo may record it. A CS2 demo has a frame for every tick, a CS:GO one records the
// shots fired since its previous frame.
function getMaxTickDelay(game: Game, tickrate: number) {
  return game === Game.CSGO ? Math.ceil(tickrate / CSGO_MIN_FRAMERATE) : 1;
}

function buildSpray({ game, tickrate }: SprayAnalysisMatch, shots: FiredShot[]): Spray {
  const [first] = shots;
  const bullets = shots.map(({ shot, point }): SprayBullet => {
    return {
      tick: shot.tick,
      recoil: {
        x: -(point.x - first.point.x),
        y: point.y - first.point.y,
      },
      // The yaw wraps around in both games, and CS:GO demos record a pitch in [0, 360[.
      compensation: {
        x: -getAngleDelta(first.shot.playerYaw, shot.playerYaw),
        y: -getAngleDelta(first.shot.playerPitch, shot.playerPitch),
      },
    };
  });

  return {
    game,
    tickrate,
    playerSteamId: first.shot.playerSteamId,
    playerName: first.shot.playerName,
    weaponName: first.shot.weaponName,
    roundNumber: first.shot.roundNumber,
    startsFromRest: first.recoilIndex < 1,
    bullets,
  };
}

function groupShotsByPlayerWeapon(game: Game, shots: SprayAnalysisShot[]) {
  const groups = new Map<string, SprayAnalysisShot[]>();
  for (const shot of shots) {
    // The recoil index of a CS2 shot is 0 when the analysis didn't record it.
    if (getRecoilIndexBeforeShot(game, shot) < 0) {
      continue;
    }

    // The fire mode is unknown when the demo was analyzed before the analyzer recorded it.
    if (getFireMode(shot) === undefined) {
      continue;
    }

    // The weapon doesn't have a fixed spray pattern, or its recoil can't be rebuilt in this game.
    if (getSprayWeapon(game, shot.weaponName) === undefined) {
      continue;
    }

    const key = `${shot.playerSteamId}-${shot.weaponId}`;
    const group = groups.get(key);
    if (group) {
      group.push(shot);
    } else {
      groups.set(key, [shot]);
    }
  }

  for (const group of groups.values()) {
    group.sort((a, b) => a.tick - b.tick);
  }

  return groups.values();
}

function getKillTicksBySteamId(kills: SprayAnalysisKill[]) {
  const killTicksBySteamId = new Map<string, number[]>();
  for (const kill of kills) {
    const ticks = killTicksBySteamId.get(kill.killerSteamId);
    if (ticks) {
      ticks.push(kill.tick);
    } else {
      killTicksBySteamId.set(kill.killerSteamId, [kill.tick]);
    }
  }

  return killTicksBySteamId;
}

// Finds the sprays of full-auto weapons with a fixed pattern in a match and rebuilds their recoil.
// A spray stops at a kill since the player is likely moving to another target after it.
export function analyzeSprays(match: SprayAnalysisMatch): Spray[] {
  const { game, tickrate, shots, kills } = match;
  const killTicksBySteamId = getKillTicksBySteamId(kills);
  const sprays: Spray[] = [];

  for (const group of groupShotsByPlayerWeapon(game, shots)) {
    const [{ weaponName, playerSteamId }] = group;
    const weapon = getSprayWeapon(game, weaponName);
    if (weapon === undefined) {
      continue;
    }

    const killTicks = killTicksBySteamId.get(playerSteamId) ?? [];
    const maxTickGap = Math.ceil(weapon.cycleTime * tickrate) + getMaxTickDelay(game, tickrate);
    let recoilTracker = createSprayRecoilTracker(weapon, tickrate);
    let previousShot: SprayAnalysisShot | undefined;
    let previousTime = Number.NEGATIVE_INFINITY;
    let sprayShots: FiredShot[] = [];
    let isSprayStopped = false;
    let isRecoilUnknown = false;

    const endSpray = () => {
      if (sprayShots.length >= MIN_BULLET_COUNT) {
        sprays.push(buildSpray(match, sprayShots));
      }
      sprayShots = [];
    };

    for (const shot of group) {
      let isFollowUp = false;
      let isAfterKill = false;
      if (previousShot !== undefined) {
        const previousTick = previousShot.tick;
        // The trigger was held since the previous shot: the weapon fired as soon as it could and moved the recoil
        // index to the next entry.
        isFollowUp =
          shot.tick - previousTick <= maxTickGap &&
          Math.abs(shot.recoilIndex - previousShot.recoilIndex - 1) < RECOIL_INDEX_TOLERANCE;
        isAfterKill = killTicks.some((tick) => tick >= previousTick && tick < shot.tick);
      }

      // The demo records only the tick of a shot, but shots of a spray are exactly 1 cycle apart.
      const time = isFollowUp
        ? previousTime + weapon.cycleTime
        : Math.max(shot.tick / tickrate, previousTime + weapon.cycleTime);

      // A tracker starts at rest, where the weapon is back after a while without firing. Starting a new one then
      // skips the pause, the CS:GO recoil is computed tick by tick between 2 shots of a tracker.
      if (previousShot !== undefined && time - previousTime > RECOIL_REST_SECONDS) {
        recoilTracker = createSprayRecoilTracker(weapon, tickrate);
        isRecoilUnknown = false;
      }

      const recoilIndex = getRecoilIndexBeforeShot(game, shot);
      const point = recoilTracker.fire({ time, recoilIndex, mode: getFireMode(shot) });

      if (!isFollowUp) {
        endSpray();
        isSprayStopped = false;
      } else if (isAfterKill) {
        endSpray();
        isSprayStopped = true;
      }

      // The tracker can't compute the kick of a shot in a fire mode without a fixed pattern, such as a Famas burst. It
      // leaves that kick out, so the recoil it computes is wrong until the weapon is back at rest.
      if (point === undefined) {
        endSpray();
        isRecoilUnknown = true;
      } else if (!isSprayStopped && !isRecoilUnknown) {
        sprayShots.push({ shot, recoilIndex, point });
      }

      previousShot = shot;
      previousTime = time;
    }

    endSpray();
  }

  return sprays.sort((a, b) => a.bullets[0].tick - b.bullets[0].tick);
}

export type SpraysSummary = {
  sprayCount: number;
  averageBulletCount: number;
  // How much of the vertical recoil the mouse movement compensated, 1 is perfect, below it the player didn't pull
  // down enough and above it they pulled down too much.
  pullDownRatio: number;
  // How much of the vertical recoil the player cancelled, from 0 to 1. 1 means every bullet landed at the height the
  // player was aiming at, 0 means the bullets landed as far from it as if the mouse had not moved at all.
  verticalControl: number;
};

// Only the vertical recoil is used, the horizontal mouse movement of a spray is mostly the player following the target.
export function summarizeSprays(sprays: Spray[]): SpraysSummary {
  let bulletCount = 0;
  let recoilSquareSum = 0;
  let compensationSum = 0;
  let recoilSum = 0;
  let impactSum = 0;
  for (const spray of sprays) {
    bulletCount += spray.bullets.length;
    for (const { recoil, compensation } of spray.bullets) {
      recoilSquareSum += recoil.y * recoil.y;
      compensationSum -= compensation.y * recoil.y;
      recoilSum += Math.abs(recoil.y);
      impactSum += Math.abs(recoil.y + compensation.y);
    }
  }

  return {
    sprayCount: sprays.length,
    averageBulletCount: sprays.length > 0 ? bulletCount / sprays.length : 0,
    pullDownRatio: recoilSquareSum > 0 ? compensationSum / recoilSquareSum : 0,
    verticalControl: recoilSum > 0 ? Math.max(0, 1 - impactSum / recoilSum) : 0,
  };
}
