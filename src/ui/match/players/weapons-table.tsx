import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { Trans } from '@lingui/react/macro';
import { GrenadeName, WeaponName } from 'csdm/common/types/counter-strike';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { roundNumber } from 'csdm/common/math/round-number';
import { roundNumberPercentage } from 'csdm/common/math/round-number-percentage';
import { sumBy } from 'csdm/common/math/sum-by';
import { isDamageBetweenOpponents } from 'csdm/ui/match/is-damage-between-opponents';
import { isKillBetweenOpponents } from 'csdm/ui/match/is-kill-between-opponents';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

function HeaderCell({ children }: { children: ReactNode }) {
  return <th className="ps-16 text-end font-normal whitespace-nowrap">{children}</th>;
}

function Value({ children }: { children: ReactNode }) {
  const formatNumber = useFormatNumber();
  const isEmpty = children === EMPTY_VALUE || children === 0 || children === '0%';
  const value = typeof children === 'number' ? formatNumber(children) : children;

  return <td className={clsx('selectable ps-16 text-end', isEmpty && 'text-gray-700')}>{value}</td>;
}

type WeaponStats = {
  weaponName: WeaponName;
  shotCount: number | null;
  hitCount: number | null;
  accuracy: number | null;
  killCount: number;
  damageCount: number;
  headshotPercentage: number | null;
};

function isGrenade(weaponName: WeaponName) {
  const grenadeNames: string[] = Object.values(GrenadeName);

  return grenadeNames.includes(weaponName);
}

function firesBullets(weaponName: WeaponName) {
  return !isGrenade(weaponName) && weaponName !== WeaponName.Bomb && weaponName !== WeaponName.World;
}

function buildWeaponsStats(match: Match, player: MatchPlayer, roundNumber: number | undefined): WeaponStats[] {
  const isInRound = (event: { roundNumber: number }) => {
    return roundNumber === undefined || event.roundNumber === roundNumber;
  };
  const kills = match.kills.filter((kill) => {
    return kill.killerSteamId === player.steamId && isKillBetweenOpponents(kill) && isInRound(kill);
  });
  const shots = match.shots.filter((shot) => shot.playerSteamId === player.steamId && isInRound(shot));
  const damages = match.damages.filter((damage) => {
    return damage.attackerSteamId === player.steamId && damage.victimSteamId !== player.steamId && isInRound(damage);
  });

  const weaponNames = new Set<WeaponName>();
  for (const event of [...kills, ...damages, ...shots]) {
    weaponNames.add(event.weaponName);
  }

  const stats: WeaponStats[] = [];
  for (const weaponName of weaponNames) {
    // Every knife swing counts as a shot, so its shots and accuracy would only say how often the player swings.
    const isKnife = weaponName === WeaponName.Knife;
    const shotCount = isKnife ? null : shots.filter((shot) => shot.weaponName === weaponName).length;
    const weaponDamages = damages.filter((damage) => damage.weaponName === weaponName);
    const damageCount = sumBy(weaponDamages.filter(isDamageBetweenOpponents), (damage) => damage.healthDamage);
    const weaponKills = kills.filter((kill) => kill.weaponName === weaponName);
    const headshotKillCount = weaponKills.filter((kill) => kill.isHeadshot).length;
    const killCount = weaponKills.length;
    const headshotPercentage = killCount === 0 ? null : roundNumberPercentage(headshotKillCount / killCount);
    let hitCount: number | null = null;
    let accuracy: number | null = null;
    if (shotCount !== null && firesBullets(weaponName)) {
      // A shot that hits a teammate is still a hit, so unlike the damage column these include teammates.
      // A shotgun shot can hit with several pellets at once, which gives one damage event per pellet.
      // Counting the ticks instead of the damage events counts that shot once, so the accuracy can't go over 100%.
      hitCount = new Set(weaponDamages.map((damage) => damage.tick)).size;
      accuracy = shotCount === 0 ? 0 : roundNumberPercentage(hitCount / shotCount);
    }

    stats.push({
      weaponName,
      shotCount,
      hitCount,
      killCount,
      damageCount,
      accuracy,
      headshotPercentage,
    });
  }

  return stats.sort((dataA, dataB) => {
    return (
      dataB.killCount - dataA.killCount ||
      dataB.damageCount - dataA.damageCount ||
      (dataB.shotCount ?? 0) - (dataA.shotCount ?? 0)
    );
  });
}

type TotalRowProps = {
  stats: WeaponStats[];
  player: MatchPlayer;
};

function TotalRow({ stats, player }: TotalRowProps) {
  const formatNumber = useFormatNumber();
  let killCount = 0;
  let damageCount = 0;
  let shotCount = 0;
  let bulletShotCount = 0;
  let hitCount = 0;
  for (const stat of stats) {
    killCount += stat.killCount;
    damageCount += stat.damageCount;
    shotCount += stat.shotCount ?? 0;
    if (stat.hitCount !== null) {
      bulletShotCount += stat.shotCount ?? 0;
      hitCount += stat.hitCount;
    }
  }

  return (
    <tr className="border-t border-gray-300 font-semibold text-gray-900">
      <th className="text-left font-semibold">
        <Trans context="Table row header">Total</Trans>
      </th>
      <Value>{killCount}</Value>
      <Value>{killCount === 0 ? EMPTY_VALUE : `${formatNumber(roundNumber(player.headshotPercentage, 1))}%`}</Value>
      <Value>{damageCount}</Value>
      <Value>{shotCount}</Value>
      <Value>{hitCount}</Value>
      <Value>{bulletShotCount === 0 ? EMPTY_VALUE : `${roundNumberPercentage(hitCount / bulletShotCount)}%`}</Value>
    </tr>
  );
}

type TableProps = {
  match: Match;
  player: MatchPlayer;
  roundNumber?: number;
};

export function WeaponsTable({ match, player, roundNumber }: TableProps) {
  const stats = buildWeaponsStats(match, player, roundNumber);

  return (
    <table className="w-full">
      <thead>
        <tr className="text-gray-700">
          <th className="text-left font-normal">
            <Trans context="Panel label">Weapon</Trans>
          </th>
          <HeaderCell>
            <Trans context="Panel label">Kills</Trans>
          </HeaderCell>
          <HeaderCell>
            <Trans context="Panel label">HS%</Trans>
          </HeaderCell>
          <HeaderCell>
            <Trans context="Panel label">Damage</Trans>
          </HeaderCell>
          <HeaderCell>
            <Trans context="Panel label">Shots</Trans>
          </HeaderCell>
          <HeaderCell>
            <Trans context="Panel label">Hits</Trans>
          </HeaderCell>
          <HeaderCell>
            <Trans context="Panel label">Accuracy</Trans>
          </HeaderCell>
        </tr>
      </thead>
      <tbody>
        {stats.length === 0 && (
          <tr>
            <td colSpan={7} className="text-gray-700">
              <Trans>No weapons used</Trans>
            </td>
          </tr>
        )}
        {stats.map((stat) => {
          return (
            <tr key={stat.weaponName}>
              <td className="selectable">{stat.weaponName}</td>
              <Value>{stat.killCount}</Value>
              <Value>{stat.headshotPercentage === null ? EMPTY_VALUE : `${stat.headshotPercentage}%`}</Value>
              <Value>{stat.damageCount}</Value>
              <Value>{stat.shotCount ?? EMPTY_VALUE}</Value>
              <Value>{stat.hitCount ?? EMPTY_VALUE}</Value>
              <Value>{stat.accuracy === null ? EMPTY_VALUE : `${stat.accuracy}%`}</Value>
            </tr>
          );
        })}
      </tbody>
      {roundNumber === undefined && stats.length > 1 && (
        <tfoot>
          <TotalRow stats={stats} player={player} />
        </tfoot>
      )}
    </table>
  );
}
