import React, { type ComponentProps } from 'react';
import { formatISO } from 'date-fns';
import { DatePicker } from 'csdm/ui/components/date-picker';
import { MatchDayButton } from './match-day-button';

type Props = Omit<ComponentProps<typeof DatePicker>, 'DayButton' | 'modifiers'> & {
  matchDates: string[] | undefined;
};

export function MatchDatePicker({ matchDates, ...props }: Props) {
  const daysWithMatches = new Set(matchDates);

  return (
    <DatePicker
      {...props}
      DayButton={MatchDayButton}
      modifiers={{
        withMatches: (date) => daysWithMatches.has(formatISO(date, { representation: 'date' })),
      }}
    />
  );
}
