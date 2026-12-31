import React from 'react';
import { Trans } from '@lingui/react/macro';
import type { Round } from 'csdm/common/types/round';
import { FilterActions } from '../../dropdown-filter/filter-actions';
import { FilterGroup } from 'csdm/ui/components/dropdown-filter/filter-group';
import { FilterValue } from '../../dropdown-filter/filter-value';

type Props = {
  rounds: Round[];
  selectedRoundNumbers: number[];
  onChange: (roundsNumber: number[]) => void;
};

export function RoundsSelect({ rounds, onChange, selectedRoundNumbers }: Props) {
  return (
    <FilterGroup
      name={<Trans context="Filter rounds category">Rounds</Trans>}
      actions={
        <FilterActions
          hasSelection={selectedRoundNumbers.length > 0}
          onSelectAllClick={() => {
            onChange(rounds.map((round) => round.number));
          }}
          onClearClick={() => {
            onChange([]);
          }}
        />
      }
    >
      <div className="flex flex-wrap gap-4">
        {rounds.map((round) => {
          const isSelected = selectedRoundNumbers.includes(round.number);

          return (
            <FilterValue
              key={round.number}
              isSelected={isSelected}
              onClick={() => {
                onChange(
                  isSelected
                    ? selectedRoundNumbers.filter((roundNumber) => roundNumber !== round.number)
                    : [...selectedRoundNumbers, round.number],
                );
              }}
            >
              {round.number}
            </FilterValue>
          );
        })}
      </div>
    </FilterGroup>
  );
}
