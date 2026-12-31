import React from 'react';
import { Trans } from '@lingui/react/macro';
import type { Game } from 'csdm/common/types/counter-strike';
import { FilterCategory } from 'csdm/ui/components/dropdown-filter/filter-category';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';
import { FilterActions } from './filter-actions';
import { useGameOptions } from 'csdm/ui/hooks/use-game-options';

type Props = {
  selectedGames: Game[];
  onChange: (games: Game[]) => void;
  hasActiveFilter: boolean;
};

export function GameFilter({ selectedGames, onChange, hasActiveFilter }: Props) {
  const options = useGameOptions();

  const onClearClick = () => {
    onChange([]);
  };

  return (
    <FilterCategory
      name={<Trans context="Games filter label">Games</Trans>}
      actions={
        <FilterActions
          hasSelection={selectedGames.length > 0}
          onClearClick={onClearClick}
          hasActiveFilter={hasActiveFilter}
        />
      }
    >
      {options.map((option) => {
        const isSelected = selectedGames.includes(option.value);

        const onClick = () => {
          const newSelectedGames = isSelected
            ? selectedGames.filter((game) => game !== option.value)
            : [...selectedGames, option.value];

          onChange(newSelectedGames);
        };
        return (
          <FilterValue key={option.value} isSelected={isSelected} onClick={onClick}>
            <span>{option.label}</span>
          </FilterValue>
        );
      })}
    </FilterCategory>
  );
}
