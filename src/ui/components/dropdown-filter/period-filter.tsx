import React from 'react';
import clsx from 'clsx';
import { parseISO } from 'date-fns';
import { useLingui } from '@lingui/react/macro';
import { formatDate as formatRangeDate, type DateRange } from 'csdm/common/date/date-range';
import { subtractDateDays } from 'csdm/common/date/subtract-date-days';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';
import { useFormatPeriod } from 'csdm/ui/hooks/use-format-period';
import { ActiveFilterIndicator } from './active-filter-indicator';
import { MatchDatePicker } from './match-date-picker';

type Preset = {
  name: string;
  label: string;
  // Today is part of the range, so the last 7 days start 6 days ago.
  daysAgo: number | undefined;
};

function usePeriodPresets() {
  const { t } = useLingui();

  const presets: Preset[] = [
    {
      name: 'all-time',
      label: t({
        context: 'Period filter preset',
        message: 'All time',
      }),
      daysAgo: undefined,
    },
    {
      name: 'today',
      label: t({
        context: 'Period filter preset',
        message: 'Today',
      }),
      daysAgo: 0,
    },
    {
      name: 'last-7-days',
      label: t({
        context: 'Period filter preset',
        message: 'Last 7 days',
      }),
      daysAgo: 6,
    },
    {
      name: 'last-30-days',
      label: t({
        context: 'Period filter preset',
        message: 'Last 30 days',
      }),
      daysAgo: 29,
    },
    {
      name: 'last-3-month',
      label: t({
        context: 'Period filter preset',
        message: 'Last 3 months',
      }),
      daysAgo: 90,
    },
    {
      name: 'last-year',
      label: t({
        context: 'Period filter preset',
        message: 'Last year',
      }),
      daysAgo: 365,
    },
    {
      name: 'last-2-years',
      label: t({
        context: 'Period filter preset',
        message: 'Last 2 years',
      }),
      daysAgo: 365 * 2,
    },
    {
      name: 'last-5-years',
      label: t({
        context: 'Period filter preset',
        message: 'Last 5 years',
      }),
      daysAgo: 365 * 5,
    },
  ];

  return { presets };
}

function getPresetRange({ daysAgo }: Preset): DateRange | undefined {
  if (daysAgo === undefined) {
    return undefined;
  }

  const now = new Date();

  return {
    from: subtractDateDays(now, daysAgo),
    to: now,
  };
}

export function useSelectedPeriodPreset(startDate: string | undefined, endDate: string | undefined) {
  const { presets } = usePeriodPresets();

  return presets.find((preset) => {
    const range = getPresetRange(preset);

    return formatRangeDate(range?.from) === startDate && formatRangeDate(range?.to) === endDate;
  });
}

type PeriodPresetsProps = {
  startDate: string | undefined;
  endDate: string | undefined;
  onRangeChange: (range: DateRange | undefined) => void;
  direction?: 'vertical' | 'horizontal';
};

export function PeriodPresets({ startDate, endDate, onRangeChange, direction = 'horizontal' }: PeriodPresetsProps) {
  const { presets } = usePeriodPresets();
  const selectedPreset = useSelectedPeriodPreset(startDate, endDate);

  return (
    <div className={clsx('flex gap-8', direction === 'vertical' ? 'flex-col' : 'max-w-[270px] flex-wrap')}>
      {presets.map((preset) => {
        return (
          <FilterValue
            key={preset.name}
            isSelected={selectedPreset?.name === preset.name}
            onClick={() => {
              onRangeChange(getPresetRange(preset));
            }}
          >
            {preset.label}
          </FilterValue>
        );
      })}
    </div>
  );
}

type Props = {
  startDate: string | undefined;
  endDate: string | undefined;
  onRangeChange: (range: DateRange | undefined) => void;
  isDisabled?: boolean;
  showFilterIndicator?: boolean;
  matchDates?: string[];
};

export function PeriodFilter({
  isDisabled,
  startDate,
  endDate,
  onRangeChange,
  showFilterIndicator = true,
  matchDates,
}: Props) {
  const formatPeriod = useFormatPeriod();
  const lastMatchDate = matchDates?.at(-1);

  const onPresetClick = (range: DateRange | undefined) => {
    if (!isDisabled) {
      onRangeChange(range);
    }
  };

  return (
    <MatchDatePicker
      startDate={startDate}
      endDate={endDate}
      isDisabled={isDisabled}
      matchDates={matchDates}
      defaultMonth={lastMatchDate === undefined ? undefined : parseISO(lastMatchDate)}
      onRangeChange={onRangeChange}
      footer={
        <div className="mt-8 flex flex-col gap-y-8">
          <PeriodPresets startDate={startDate} endDate={endDate} onRangeChange={onPresetClick} />
          {startDate && endDate && (
            <div className="flex items-center gap-x-8">
              <p>{formatPeriod({ startDate, endDate })}</p>
              {showFilterIndicator && <ActiveFilterIndicator />}
            </div>
          )}
        </div>
      }
    />
  );
}
