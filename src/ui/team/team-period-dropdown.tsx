import React from 'react';
import { getPeriod } from 'csdm/common/date/get-period';
import type { Period } from 'csdm/common/types/period';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { PeriodCalendarFilter } from 'csdm/ui/components/dropdown-filter/period-calendar-filter';
import { useSelectedPeriodPreset } from 'csdm/ui/components/dropdown-filter/period-filter';
import { CalendarIcon } from 'csdm/ui/icons/calendar-icon';
import { useFormatPeriod } from 'csdm/ui/hooks/use-format-period';
import { useTeamProfileSettings } from 'csdm/ui/settings/use-team-profile-settings';
import { useFetchTeam } from './use-fetch-team';
import { useTeamMatchDates } from './use-team-match-dates';

function TeamPeriodFilter() {
  const { startDate, endDate } = useTeamProfileSettings();
  const fetchTeam = useFetchTeam();
  const matchDates = useTeamMatchDates();

  const onChange = async (period: Period | undefined) => {
    await fetchTeam({
      startDate: period?.startDate,
      endDate: period?.endDate,
    });
  };

  return (
    <div className="p-8">
      <PeriodCalendarFilter period={getPeriod(startDate, endDate)} matchDates={matchDates} onChange={onChange} />
    </div>
  );
}

export function TeamPeriodDropdown() {
  const { startDate, endDate } = useTeamProfileSettings();
  const formatPeriod = useFormatPeriod();
  const selectedPreset = useSelectedPeriodPreset(startDate, endDate);
  const period = getPeriod(startDate, endDate);

  return (
    <DropdownFilter Icon={CalendarIcon} label={selectedPreset?.label ?? (period && formatPeriod(period))}>
      <TeamPeriodFilter />
    </DropdownFilter>
  );
}
