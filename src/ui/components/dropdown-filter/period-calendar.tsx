import React, { useState } from 'react';
import { formatISO, parseISO, subDays } from 'date-fns';
import { formatDate, type DateRange } from 'csdm/common/date/date-range';
import type { Period } from 'csdm/common/types/period';
import { DatePicker } from 'csdm/ui/components/date-picker';
import { MatchDayButton } from './match-day-button';

function getPeriodId({ startDate, endDate }: Period) {
  return `${startDate}-${endDate}`;
}

type Props = {
  period: Period | undefined;
  pendingStartDate: string | undefined; // The first click only selects the start, so that the stats are not fetched for a single day before the second one.
  comparedPeriod?: Period; // When defined, the calendar selects an earlier period to compare with this one.
  matchDates: string[] | undefined;
  onPendingStartDateChange: (startDate: string | undefined) => void;
  onChange: (period: Period) => void;
};

export function PeriodCalendar({
  period,
  pendingStartDate,
  comparedPeriod,
  matchDates,
  onPendingStartDateChange,
  onChange,
}: Props) {
  const [today] = useState(() => new Date());
  const lastMatchDate = matchDates?.at(-1);
  const lastDate = period?.endDate ?? lastMatchDate;
  const lastMonth = lastDate === undefined ? today : parseISO(lastDate);
  const periodId = period ? getPeriodId(period) : lastMatchDate;
  const [month, setMonth] = useState(lastMonth);
  const [displayedPeriodId, setDisplayedPeriodId] = useState(periodId);
  const [pickedPeriodId, setPickedPeriodId] = useState<string | undefined>(undefined);

  if (periodId !== displayedPeriodId) {
    setDisplayedPeriodId(periodId);
    setPickedPeriodId(undefined);
    // The month doesn't move when the period comes from the calendar, otherwise the focused day could disappear.
    if (periodId !== pickedPeriodId) {
      setMonth(lastMonth);
    }
  }

  const daysWithMatches = new Set(matchDates);

  const onRangeChange = (range: DateRange | undefined) => {
    const startDate = formatDate(range?.from);
    const endDate = formatDate(range?.to);
    if (startDate === undefined || endDate === undefined) {
      onPendingStartDateChange(startDate);
      return;
    }

    const newPeriod: Period = { startDate, endDate };
    setPickedPeriodId(getPeriodId(newPeriod));
    onChange(newPeriod);
  };

  return (
    <DatePicker
      startDate={pendingStartDate ?? period?.startDate}
      endDate={pendingStartDate === undefined ? period?.endDate : undefined}
      variant={comparedPeriod ? 'secondary' : 'primary'}
      highlightedRange={
        comparedPeriod && {
          from: parseISO(comparedPeriod.startDate),
          to: parseISO(comparedPeriod.endDate),
        }
      }
      lastAvailableDay={comparedPeriod && subDays(parseISO(comparedPeriod.startDate), 1)}
      DayButton={MatchDayButton}
      modifiers={{
        withMatches: (date) => daysWithMatches.has(formatISO(date, { representation: 'date' })),
      }}
      startNewRangeOnSelect={true}
      onRangeChange={onRangeChange}
      month={month}
      onMonthChange={setMonth}
    />
  );
}
