import React from 'react';
import { Weapons } from './weapons';
import { CurrentWeapon } from './current-weapon';
import type { TeamNumber, WeaponName } from 'csdm/common/types/counter-strike';
import { HealthArmorState } from './health-armor-state';
import { useViewerContext } from '../use-viewer-context';
import { buildPlayerId } from '../build-player-id';
import { useFormatMoney } from 'csdm/ui/hooks/use-format-money';

type Props = {
  steamId: string;
  isAlive: boolean;
  name: string;
  side: TeamNumber;
  health: number;
  armor: number;
  money: number;
  hasHelmet: boolean;
  hasBomb: boolean;
  weapons: WeaponName[];
  currentWeaponName: WeaponName;
};

export function PlayerRow({
  steamId,
  isAlive,
  name,
  health,
  side,
  money,
  hasHelmet,
  hasBomb,
  armor,
  weapons,
  currentWeaponName,
}: Props) {
  const { focusedPlayerId, updateFocusedPlayerId } = useViewerContext();
  const formatMoney = useFormatMoney();

  const playerId = buildPlayerId(steamId, name);
  const isFocused = focusedPlayerId === playerId;
  const onClick = () => {
    updateFocusedPlayerId(playerId);
  };

  return (
    <div
      className="relative flex cursor-pointer items-center gap-x-8 p-4"
      style={{
        boxShadow: isFocused ? '0 0 0 1px red inset' : undefined,
      }}
      onClick={onClick}
    >
      <HealthArmorState
        health={health}
        armor={armor}
        hasHelmet={hasHelmet}
        side={side}
        isAlive={isAlive}
        hasBomb={hasBomb}
      />
      <div className="flex w-[112px] flex-col justify-center">
        <p className="truncate" title={name}>
          {name}
        </p>
        <p>{formatMoney(money)}</p>
      </div>
      <Weapons weapons={weapons} currentWeapon={currentWeaponName} playerName={name} />
      {isAlive && <CurrentWeapon weaponName={currentWeaponName} />}
    </div>
  );
}
