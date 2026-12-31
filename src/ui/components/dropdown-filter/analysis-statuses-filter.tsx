import React from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { AnalysisStatusFilter } from 'csdm/common/types/analysis-status-filter';
import { FilterCategory } from 'csdm/ui/components/dropdown-filter/filter-category';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';
import { FilterActions } from './filter-actions';

type Option = {
  status: AnalysisStatusFilter;
  name: string;
};

type Props = {
  selectedStatuses: AnalysisStatusFilter[];
  onChange: (statuses: AnalysisStatusFilter[]) => void;
  hasActiveFilter: boolean;
};

export function AnalysisStatusesFilter({ selectedStatuses, onChange, hasActiveFilter }: Props) {
  const { t } = useLingui();
  const options: Option[] = [
    {
      status: AnalysisStatusFilter.NotInDatabase,
      name: t({
        context: 'Option label for demo analysis status',
        message: 'Not in database',
      }),
    },
    {
      status: AnalysisStatusFilter.Pending,
      name: t({
        context: 'Option label for demo analysis status',
        message: 'Pending',
      }),
    },
    {
      status: AnalysisStatusFilter.InProgress,
      name: t({
        context: 'Option label for demo analysis status',
        message: 'In progress',
      }),
    },
    {
      status: AnalysisStatusFilter.InDatabase,
      name: t({
        context: 'Option label for demo analysis status',
        message: 'In database',
      }),
    },
    {
      status: AnalysisStatusFilter.Error,
      name: t({
        context: 'Option label for demo analysis status',
        message: 'Error',
      }),
    },
  ];

  const onClearClick = () => {
    onChange([]);
  };

  return (
    <FilterCategory
      name={<Trans context="Demo analysis status">Status</Trans>}
      actions={
        <FilterActions
          hasSelection={selectedStatuses.length > 0}
          onClearClick={onClearClick}
          hasActiveFilter={hasActiveFilter}
        />
      }
    >
      {options.map((option) => {
        const isSelected = selectedStatuses.includes(option.status);

        const onClick = () => {
          const newSelectedStatuses = isSelected
            ? selectedStatuses.filter((status) => status !== option.status)
            : [...selectedStatuses, option.status];

          onChange(newSelectedStatuses);
        };
        return (
          <FilterValue key={option.status} isSelected={isSelected} onClick={onClick}>
            {option.name}
          </FilterValue>
        );
      })}
    </FilterCategory>
  );
}
