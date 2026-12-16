import {
  createRecoilTracker,
  getWeapons,
  type Game as RecoilModel,
  type RecoilTracker,
} from '@akiver/cs-spray-patterns';
import { Game, WeaponName } from 'csdm/common/types/counter-strike';

const recoilModels: Record<Game, RecoilModel> = {
  [Game.CSGO]: 'csgo',
  [Game.CS2]: 'cs2',
  [Game.CS2LT]: 'cs2', // Not checked against its demos.
};

// The full-auto weapons that have a fixed spray pattern, with their name in the game files.
// Shotguns, auto snipers and the R8 that recovers before its next shot are not included.
const entityNames: Partial<Record<WeaponName, string>> = {
  [WeaponName.AK47]: 'weapon_ak47',
  [WeaponName.M4A4]: 'weapon_m4a1',
  [WeaponName.M4A1]: 'weapon_m4a1_silencer',
  [WeaponName.GalilAR]: 'weapon_galilar',
  [WeaponName.Famas]: 'weapon_famas',
  [WeaponName.AUG]: 'weapon_aug',
  [WeaponName.SG553]: 'weapon_sg556',
  [WeaponName.Mac10]: 'weapon_mac10',
  [WeaponName.MP9]: 'weapon_mp9',
  [WeaponName.MP7]: 'weapon_mp7',
  [WeaponName.MP5]: 'weapon_mp5sd',
  [WeaponName.UMP45]: 'weapon_ump45',
  [WeaponName.P90]: 'weapon_p90',
  [WeaponName.PPBizon]: 'weapon_bizon',
  [WeaponName.M249]: 'weapon_m249',
  [WeaponName.Negev]: 'weapon_negev',
  [WeaponName.CZ75]: 'weapon_cz75a',
};

// The weapons whose recoil can't be rebuilt in a game.
// The recoil of the CS:GO CZ75 changed over the years and the recoil model has only its last values.
const unsupportedWeaponNames: Partial<Record<Game, WeaponName[]>> = {
  [Game.CSGO]: [WeaponName.CZ75],
};

const cycleTimesByRecoilModel = new Map<RecoilModel, Map<string, number>>();

function getCycleTime(recoilModel: RecoilModel, entityName: string) {
  let cycleTimes = cycleTimesByRecoilModel.get(recoilModel);
  if (cycleTimes === undefined) {
    cycleTimes = new Map(getWeapons(recoilModel).map((weapon) => [weapon.name, weapon.cycleTime]));
    cycleTimesByRecoilModel.set(recoilModel, cycleTimes);
  }

  return cycleTimes.get(entityName);
}

export type SprayWeapon = {
  recoilModel: RecoilModel;
  entityName: string;
  cycleTime: number; // seconds between 2 shots
};

export function getSprayWeapon(game: Game, weaponName: WeaponName): SprayWeapon | undefined {
  const recoilModel = recoilModels[game];
  const entityName = entityNames[weaponName];
  if (entityName === undefined || unsupportedWeaponNames[game]?.includes(weaponName)) {
    return undefined;
  }

  const cycleTime = getCycleTime(recoilModel, entityName);

  return cycleTime === undefined ? undefined : { recoilModel, entityName, cycleTime };
}

// Follows the recoil of the shots a player fired with the weapon, starting at rest.
// The recoil depends on the tickrate only in CS:GO.
export function createSprayRecoilTracker(weapon: SprayWeapon, tickrate: number): RecoilTracker {
  return createRecoilTracker(weapon.recoilModel, weapon.entityName, { tickrate });
}

export function getSprayWeaponNames() {
  return Object.keys(entityNames) as WeaponName[];
}
