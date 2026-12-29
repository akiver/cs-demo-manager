import React, { type ReactNode } from 'react';
import { Plural, Trans } from '@lingui/react/macro';
import type { Period } from 'csdm/common/types/period';
import { useFormatPeriod } from 'csdm/ui/hooks/use-format-period';

function countDatesInPeriod(dates: string[], { startDate, endDate }: Period) {
  return dates.filter((date) => date >= startDate && date <= endDate).length;
}

type Props = {
  period: Period | undefined;
  pendingStartDate: string | undefined;
  matchDates: string[] | undefined;
};

export function PeriodSummary({ period, pendingStartDate, matchDates }: Props) {
  const formatPeriod = useFormatPeriod();
  let label: ReactNode;
  let matchCount: number | undefined;
  if (pendingStartDate !== undefined) {
    label = `${formatPeriod({ startDate: pendingStartDate, endDate: pendingStartDate })} - …`;
  } else if (period === undefined) {
    label = <Trans context="Period filter preset">All time</Trans>;
    matchCount = matchDates?.length;
  } else {
    label = formatPeriod(period);
    matchCount = matchDates && countDatesInPeriod(matchDates, period);
  }

  return (
    <div className="flex flex-col">
      <p className="text-body-strong break-keep text-gray-900">{label}</p>
      <p className="text-caption text-gray-700">
        {matchCount === undefined ? (
          // Keeps the line so that the calendar below doesn't move while a period is being selected.
          <>&nbsp;</>
        ) : (
          <Plural value={matchCount} one="# match" other="# matches" />
        )}
      </p>
    </div>
  );
}
