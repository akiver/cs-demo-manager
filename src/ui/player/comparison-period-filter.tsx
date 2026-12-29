import React, { useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { getPreviousPeriod } from 'csdm/common/date/get-previous-period';
import type { Period } from 'csdm/common/types/period';
import { FilterGroup } from 'csdm/ui/components/dropdown-filter/filter-group';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';
import { PeriodCalendar } from 'csdm/ui/components/dropdown-filter/period-calendar';
import { PeriodSummary } from 'csdm/ui/components/dropdown-filter/period-summary';

type Props = {
  selectedPeriod: Period | undefined;
  comparisonPeriod: Period | undefined;
  matchDates: string[] | undefined;
  onChange: (period: Period | undefined) => void;
};

export function ComparisonPeriodFilter({ selectedPeriod, comparisonPeriod, matchDates, onChange }: Props) {
  const [pendingStartDate, setPendingStartDate] = useState<string | undefined>(undefined);
  if (selectedPeriod === undefined) {
    return (
      <FilterGroup name={<Trans>Compare with</Trans>}>
        <p className="w-[252px] text-caption">
          <Trans>Select a period to compare it with the previous one or with a custom one.</Trans>
        </p>
      </FilterGroup>
    );
  }

  const period = comparisonPeriod ?? getPreviousPeriod(selectedPeriod);

  const onPeriodChange = (newPeriod: Period | undefined) => {
    setPendingStartDate(undefined);
    onChange(newPeriod);
  };

  return (
    <FilterGroup name={<Trans>Compare with</Trans>}>
      <PeriodSummary period={period} pendingStartDate={pendingStartDate} matchDates={matchDates} />
      <PeriodCalendar
        period={period}
        pendingStartDate={pendingStartDate}
        onPendingStartDateChange={setPendingStartDate}
        comparedPeriod={selectedPeriod}
        matchDates={matchDates}
        onChange={onPeriodChange}
      />
      <div className="flex">
        <FilterValue
          isSelected={comparisonPeriod === undefined}
          onClick={() => {
            onPeriodChange(undefined);
          }}
        >
          <Trans>Previous period</Trans>
        </FilterValue>
      </div>
    </FilterGroup>
  );
}
