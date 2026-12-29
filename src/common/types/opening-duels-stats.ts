import type { WeaponName } from './counter-strike';

export type OpeningDuelsStats = {
  successPercentage: number | null;
  tradePercentage: number | null;
  bestWeapon: WeaponName;
};
