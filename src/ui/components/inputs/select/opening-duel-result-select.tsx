import React from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { OpeningDuelResult } from 'csdm/common/types/opening-duel-result';
import type { SelectOption } from 'csdm/ui/components/inputs/select';
import { FilterGroup } from 'csdm/ui/components/dropdown-filter/filter-group';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';

type Props = {
  selectedResult: OpeningDuelResult | undefined;
  onChange: (result: OpeningDuelResult | undefined) => void;
};

export function OpeningDuelResultSelect({ onChange, selectedResult }: Props) {
  const { t } = useLingui();
  const results: SelectOption<OpeningDuelResult>[] = [
    {
      value: OpeningDuelResult.Won,
      label: t({
        context: 'Opening duel result select option',
        message: 'Won',
      }),
    },
    {
      value: OpeningDuelResult.Lost,
      label: t({
        context: 'Opening duel result select option',
        message: 'Lost',
      }),
    },
  ];

  return (
    <FilterGroup name={<Trans context="Opening duel result filter category">Opening duel result</Trans>}>
      <div className="flex flex-wrap gap-4">
        {results.map((result) => {
          const isSelected = selectedResult === result.value;

          return (
            <FilterValue
              key={result.value}
              isSelected={isSelected}
              onClick={() => {
                onChange(isSelected ? undefined : result.value);
              }}
            >
              {result.label}
            </FilterValue>
          );
        })}
      </div>
    </FilterGroup>
  );
}
