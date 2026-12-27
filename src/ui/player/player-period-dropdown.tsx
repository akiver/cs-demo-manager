import React, { useState, type ReactNode } from 'react';
import { useMatch } from 'react-router';
import { Trans } from '@lingui/react/macro';
import { formatDate, type DateRange } from 'csdm/common/date/date-range';
import type { Period } from 'csdm/common/types/period';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { FilterGroup } from 'csdm/ui/components/dropdown-filter/filter-group';
import { PeriodPresets, useSelectedPeriodPreset } from 'csdm/ui/components/dropdown-filter/period-filter';
import { RoutePath } from 'csdm/ui/routes-paths';
import { usePlayerProfileSettings } from 'csdm/ui/settings/use-player-profile-settings';
import { ComparisonPeriodFilter } from './comparison-period-filter';
import { RECENT_MATCH_COUNT } from './overview/get-recent-stats';
import { PeriodCalendar } from './period-calendar';
import { PeriodSummary } from './period-summary';
import { useFetchPlayer } from './use-fetch-player';
import { useFormatPeriod } from 'csdm/ui/hooks/use-format-period';
import { usePlayerMatchDates } from './use-player-match-dates';
import { useUnsafePlayer } from './use-unsafe-player';

function useIsOverviewTab() {
  return useMatch(`${RoutePath.Players}/:steamId`) !== null;
}

function getSelectedPeriod(startDate: string | undefined, endDate: string | undefined): Period | undefined {
  return startDate !== undefined && endDate !== undefined ? { startDate, endDate } : undefined;
}

function PlayerPeriodFilters() {
  const { startDate, endDate, comparisonPeriod } = usePlayerProfileSettings();
  const fetchPlayer = useFetchPlayer();
  const matchDates = usePlayerMatchDates();
  const [pendingStartDate, setPendingStartDate] = useState<string | undefined>(undefined);
  const isOverviewTab = useIsOverviewTab();
  const period = getSelectedPeriod(startDate, endDate);

  const onPeriodChange = async (newPeriod: Period | undefined) => {
    setPendingStartDate(undefined);
    const isComparisonValid =
      newPeriod === undefined || comparisonPeriod === undefined || comparisonPeriod.endDate < newPeriod.startDate;

    await fetchPlayer({
      startDate: newPeriod?.startDate,
      endDate: newPeriod?.endDate,
      comparisonPeriod: isComparisonValid ? comparisonPeriod : undefined,
    });
  };
  const onPresetClick = async (range: DateRange | undefined) => {
    await onPeriodChange(getSelectedPeriod(formatDate(range?.from), formatDate(range?.to)));
  };
  const onComparisonPeriodChange = async (comparisonPeriod: Period | undefined) => {
    await fetchPlayer({
      comparisonPeriod,
    });
  };

  return (
    <div className="flex flex-col min-[900px]:flex-row">
      <div className="p-8">
        <FilterGroup name={<Trans>Period</Trans>}>
          <PeriodSummary period={period} pendingStartDate={pendingStartDate} matchDates={matchDates} />
          <div className="flex gap-x-12">
            <PeriodPresets startDate={startDate} endDate={endDate} onRangeChange={onPresetClick} direction="vertical" />
            <PeriodCalendar
              period={period}
              pendingStartDate={pendingStartDate}
              onPendingStartDateChange={setPendingStartDate}
              matchDates={matchDates}
              onChange={onPeriodChange}
            />
          </div>
        </FilterGroup>
      </div>
      {isOverviewTab && (
        <div className="border-t border-gray-300 p-8 min-[900px]:border-t-0 min-[900px]:border-l">
          <ComparisonPeriodFilter
            key={`${startDate}-${endDate}`}
            selectedPeriod={period}
            comparisonPeriod={comparisonPeriod}
            matchDates={matchDates}
            onChange={onComparisonPeriodChange}
          />
        </div>
      )}
    </div>
  );
}

export function PlayerPeriodDropdown() {
  const { startDate, endDate, comparisonPeriod } = usePlayerProfileSettings();
  const formatPeriod = useFormatPeriod();
  const selectedPreset = useSelectedPeriodPreset(startDate, endDate);
  const player = useUnsafePlayer();
  const isOverviewTab = useIsOverviewTab();
  const period = getSelectedPeriod(startDate, endDate);

  let comparison: ReactNode;
  if (period !== undefined) {
    comparison = comparisonPeriod === undefined ? <Trans>vs previous period</Trans> : <Trans>vs custom period</Trans>;
  } else if (player !== undefined && player.matchCount > RECENT_MATCH_COUNT) {
    comparison = <Trans>vs last {RECENT_MATCH_COUNT} matches</Trans>;
  }

  return (
    <DropdownFilter
      label={
        <span className="flex gap-x-4">
          <span>{selectedPreset?.label ?? (period && formatPeriod(period))}</span>
          {isOverviewTab && comparison !== undefined && <span className="text-gray-700">{comparison}</span>}
        </span>
      }
    >
      <PlayerPeriodFilters />
    </DropdownFilter>
  );
}
