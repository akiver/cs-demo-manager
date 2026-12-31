import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ActiveFilterIndicator } from 'csdm/ui/components/dropdown-filter/active-filter-indicator';
import { FilterCategory } from 'csdm/ui/components/dropdown-filter/filter-category';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';

type Props = {
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

export function BannedPlayersFilter({ isSelected, onChange }: Props) {
  const onClick = () => {
    onChange(!isSelected);
  };

  return (
    <FilterCategory
      name={<Trans context="Ban filter title">Bans</Trans>}
      actions={isSelected ? <ActiveFilterIndicator /> : undefined}
    >
      <FilterValue isSelected={isSelected} onClick={onClick}>
        <Trans context="Match filter">With banned players</Trans>
      </FilterValue>
    </FilterCategory>
  );
}
