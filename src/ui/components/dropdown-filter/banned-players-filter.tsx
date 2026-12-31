import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ActiveFilterIndicator } from 'csdm/ui/components/dropdown-filter/active-filter-indicator';
import { Checkbox } from 'csdm/ui/components/inputs/checkbox';

type Props = {
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

export function BannedPlayersFilter({ isSelected, onChange }: Props) {
  return (
    <div className="flex items-center justify-between gap-x-8">
      <div>
        <Checkbox
          label={<Trans context="Match filter">Only matches with banned players</Trans>}
          isChecked={isSelected}
          onChange={(event) => {
            onChange(event.target.checked);
          }}
        />
      </div>
      {isSelected && <ActiveFilterIndicator />}
    </div>
  );
}
