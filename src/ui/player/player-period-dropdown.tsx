import React, { type ReactNode } from 'react';
import { useMatch } from 'react-router';
import { Trans } from '@lingui/react/macro';
import { getPeriod } from 'csdm/common/date/get-period';
import type { Period } from 'csdm/common/types/period';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { PeriodCalendarFilter } from 'csdm/ui/components/dropdown-filter/period-calendar-filter';
import { useSelectedPeriodPreset } from 'csdm/ui/components/dropdown-filter/period-filter';
import { RoutePath } from 'csdm/ui/routes-paths';
import { usePlayerProfileSettings } from 'csdm/ui/settings/use-player-profile-settings';
import { ComparisonPeriodFilter } from './comparison-period-filter';
import { RECENT_MATCH_COUNT } from './overview/get-recent-stats';
import { useFetchPlayer } from './use-fetch-player';
import { CalendarIcon } from 'csdm/ui/icons/calendar-icon';
import { useFormatPeriod } from 'csdm/ui/hooks/use-format-period';
import { usePlayerMatchDates } from './use-player-match-dates';
import { useUnsafePlayer } from './use-unsafe-player';

function useIsOverviewTab() {
  return useMatch(`${RoutePath.Players}/:steamId`) !== null;
}

function PlayerPeriodFilters() {
  const { startDate, endDate, comparisonPeriod } = usePlayerProfileSettings();
  const fetchPlayer = useFetchPlayer();
  const matchDates = usePlayerMatchDates();
  const isOverviewTab = useIsOverviewTab();
  const period = getPeriod(startDate, endDate);

  const onPeriodChange = async (newPeriod: Period | undefined) => {
    const isComparisonValid =
      newPeriod === undefined || comparisonPeriod === undefined || comparisonPeriod.endDate < newPeriod.startDate;

    await fetchPlayer({
      startDate: newPeriod?.startDate,
      endDate: newPeriod?.endDate,
      comparisonPeriod: isComparisonValid ? comparisonPeriod : undefined,
    });
  };
  const onComparisonPeriodChange = async (comparisonPeriod: Period | undefined) => {
    await fetchPlayer({
      comparisonPeriod,
    });
  };

  return (
    <div className="flex flex-col min-[900px]:flex-row">
      <div className="p-8">
        <PeriodCalendarFilter period={period} matchDates={matchDates} onChange={onPeriodChange} />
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
  const period = getPeriod(startDate, endDate);

  let comparison: ReactNode;
  if (period !== undefined) {
    comparison = comparisonPeriod === undefined ? <Trans>vs previous period</Trans> : <Trans>vs custom period</Trans>;
  } else if (player !== undefined && player.matchCount > RECENT_MATCH_COUNT) {
    comparison = <Trans>vs last {RECENT_MATCH_COUNT} matches</Trans>;
  }

  return (
    <DropdownFilter
      Icon={CalendarIcon}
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
