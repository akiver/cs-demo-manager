import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import { GrenadeName, WeaponName } from 'csdm/common/types/counter-strike';
import { Panel, PanelTitle } from 'csdm/ui/components/panel';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import type { Kill } from 'csdm/common/types/kill';
import { roundNumberPercentage } from 'csdm/common/math/round-number-percentage';

function Value({ children }: { children: ReactNode }) {
  return <span className="selectable text-right">{children}</span>;
}

type WeaponStats = {
  weaponName: WeaponName;
  shotCount: number | null; // Null for weapons that don't fire bullets
  hitCount: number | null; // Null for weapons that don't fire bullets
  accuracy: number | null;
  killCount: number;
  damageCount: number;
  headshotPercentage: number | null; // Null when the weapon has no kills.
};

function isGrenade(weaponName: WeaponName) {
  const grenadeNames: string[] = Object.values(GrenadeName);

  return grenadeNames.includes(weaponName);
}

function firesBullets(weaponName: WeaponName) {
  return !isGrenade(weaponName) && weaponName !== WeaponName.Bomb && weaponName !== WeaponName.World;
}

function buildWeaponsStats(match: Match, player: MatchPlayer, kills: Kill[]): WeaponStats[] {
  const shots = match.shots.filter((shot) => shot.playerSteamId === player.steamId);
  const damages = match.damages.filter((damage) => {
    return damage.attackerSteamId === player.steamId && damage.victimSteamId !== player.steamId;
  });

  const weaponNames = new Set<WeaponName>();
  for (const event of [...kills, ...damages]) {
    weaponNames.add(event.weaponName);
  }
  for (const shot of shots) {
    if (!isGrenade(shot.weaponName)) {
      weaponNames.add(shot.weaponName);
    }
  }

  const stats: WeaponStats[] = [];
  for (const weaponName of weaponNames) {
    // Every knife swing counts as a shot, so its shots and accuracy would only say how often the player swings.
    const isKnife = weaponName === WeaponName.Knife;
    const shotCount = isKnife ? null : shots.filter((shot) => shot.weaponName === weaponName).length;
    const weaponDamages = damages.filter((damage) => damage.weaponName === weaponName);
    const damageCount = weaponDamages.reduce((total, damage) => total + damage.healthDamage, 0);
    const weaponKills = kills.filter((kill) => kill.weaponName === weaponName);
    const headshotKillCount = weaponKills.filter((kill) => kill.isHeadshot).length;
    const killCount = weaponKills.length;
    const headshotPercentage = killCount === 0 ? null : roundNumberPercentage(headshotKillCount / killCount);
    let hitCount: number | null = null;
    let accuracy: number | null = null;
    if (shotCount !== null && firesBullets(weaponName)) {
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
    return dataB.killCount - dataA.killCount || dataB.damageCount - dataA.damageCount;
  });
}

type Props = {
  match: Match;
  player: MatchPlayer;
  kills: Kill[];
};

export function WeaponsPanel({ match, player, kills }: Props) {
  const stats = buildWeaponsStats(match, player, kills);

  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Weapons</Trans>
        </PanelTitle>
      }
      fitHeight={true}
    >
      <div className="grid grid-cols-7 gap-8 text-gray-900">
        <p>
          <Trans context="Panel label">Name</Trans>
        </p>
        <p className="text-right">
          <Trans context="Panel label">Kills</Trans>
        </p>
        <p className="text-right">
          <Trans context="Panel label">HS%</Trans>
        </p>
        <p className="text-right">
          <Trans context="Panel label">Damages</Trans>
        </p>
        <p className="text-right">
          <Trans context="Panel label">Shots</Trans>
        </p>
        <p className="text-right">
          <Trans context="Panel label">Hits</Trans>
        </p>
        <p className="text-right">
          <Trans context="Panel label">Accuracy</Trans>
        </p>
      </div>
      {stats.map((stat) => {
        return (
          <div className="grid grid-cols-7 gap-8" key={stat.weaponName}>
            <span className="selectable">{stat.weaponName}</span>
            <Value>{stat.killCount}</Value>
            <Value>{stat.headshotPercentage === null ? '-' : `${stat.headshotPercentage}%`}</Value>
            <Value>{stat.damageCount}</Value>
            <Value>{stat.shotCount ?? '-'}</Value>
            <Value>{stat.hitCount ?? '-'}</Value>
            <Value>{stat.accuracy === null ? '-' : `${stat.accuracy}%`}</Value>
          </div>
        );
      })}
    </Panel>
  );
}
