import React from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { WeaponType } from 'csdm/common/types/counter-strike';
import { FilterActions } from '../../dropdown-filter/filter-actions';
import { FilterGroup } from 'csdm/ui/components/dropdown-filter/filter-group';
import { FilterValue } from '../../dropdown-filter/filter-value';

type Props = {
  onChange: (weaponTypes: WeaponType[]) => void;
  selectedWeaponTypes: WeaponType[];
};

export function WeaponTypesFilter({ onChange, selectedWeaponTypes }: Props) {
  const { t } = useLingui();

  const weaponTypes: Array<{ value: WeaponType; label: string }> = [
    {
      value: WeaponType.Pistol,
      label: t({
        id: 'weaponType.pistol',
        message: 'Pistol',
      }),
    },
    {
      value: WeaponType.SMG,
      label: t({
        id: 'weaponType.smg',
        message: 'SMG',
      }),
    },
    {
      value: WeaponType.Rifle,
      label: t({
        id: 'weaponType.rifle',
        message: 'Rifle',
      }),
    },
    {
      value: WeaponType.Sniper,
      label: t({
        id: 'weaponType.sniper',
        message: 'Sniper',
      }),
    },
    {
      value: WeaponType.Shotgun,
      label: t({
        id: 'weaponType.shotgun',
        message: 'Shotgun',
      }),
    },
    {
      value: WeaponType.MachineGun,
      label: t({
        id: 'weaponType.machineGun',
        message: 'Machine gun',
      }),
    },
    {
      value: WeaponType.Grenade,
      label: t({
        id: 'weaponType.grenade',
        message: 'Grenade',
      }),
    },
    {
      value: WeaponType.Melee,
      label: t({
        id: 'weaponType.melee',
        message: 'Melee',
      }),
    },
  ];

  return (
    <FilterGroup
      name={<Trans context="Filter weapon types category">Weapon types</Trans>}
      actions={
        <FilterActions
          hasSelection={selectedWeaponTypes.length > 0}
          onSelectAllClick={() => {
            onChange(weaponTypes.map((weaponType) => weaponType.value));
          }}
          onClearClick={() => {
            onChange([]);
          }}
        />
      }
    >
      <div className="flex flex-wrap gap-4">
        {weaponTypes.map((weaponType) => {
          const isSelected = selectedWeaponTypes.includes(weaponType.value);

          return (
            <FilterValue
              key={weaponType.value}
              isSelected={isSelected}
              onClick={() => {
                onChange(
                  isSelected
                    ? selectedWeaponTypes.filter((type) => type !== weaponType.value)
                    : [...selectedWeaponTypes, weaponType.value],
                );
              }}
            >
              {weaponType.label}
            </FilterValue>
          );
        })}
      </div>
    </FilterGroup>
  );
}
