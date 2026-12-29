import React, { useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { formatDate, type DateRange } from 'csdm/common/date/date-range';
import { getPeriod } from 'csdm/common/date/get-period';
import type { Period } from 'csdm/common/types/period';
import { FilterGroup } from './filter-group';
import { PeriodCalendar } from './period-calendar';
import { PeriodPresets } from './period-filter';
import { PeriodSummary } from './period-summary';

type Props = {
  period: Period | undefined;
  matchDates: string[] | undefined;
  onChange: (period: Period | undefined) => void;
};

export function PeriodCalendarFilter({ period, matchDates, onChange }: Props) {
  const [pendingStartDate, setPendingStartDate] = useState<string | undefined>(undefined);

  const onPeriodChange = (newPeriod: Period | undefined) => {
    setPendingStartDate(undefined);
    onChange(newPeriod);
  };
  const onPresetClick = (range: DateRange | undefined) => {
    onPeriodChange(getPeriod(formatDate(range?.from), formatDate(range?.to)));
  };

  return (
    <FilterGroup name={<Trans>Period</Trans>}>
      <PeriodSummary period={period} pendingStartDate={pendingStartDate} matchDates={matchDates} />
      <div className="flex gap-x-12">
        <PeriodPresets
          startDate={period?.startDate}
          endDate={period?.endDate}
          onRangeChange={onPresetClick}
          direction="vertical"
        />
        <PeriodCalendar
          period={period}
          pendingStartDate={pendingStartDate}
          onPendingStartDateChange={setPendingStartDate}
          matchDates={matchDates}
          onChange={onPeriodChange}
        />
      </div>
    </FilterGroup>
  );
}
