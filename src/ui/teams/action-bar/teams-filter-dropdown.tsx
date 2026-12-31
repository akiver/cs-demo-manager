import React from 'react';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { FilterFooter } from 'csdm/ui/components/dropdown-filter/filter-footer';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { Status } from 'csdm/common/types/status';
import { TeamCount } from '../table/team-count';
import { useTeamsStatus } from '../use-teams-status';
import { useFetchTeams } from '../use-fetch-teams';
import { useActiveTeamsFilters } from '../use-active-teams-filters';
import { useTeamsSettings } from 'csdm/ui/settings/use-teams-settings';
import { PeriodFilter } from 'csdm/ui/components/dropdown-filter/period-filter';
import { formatDate, type DateRange } from 'csdm/common/date/date-range';

export function TeamsFilterDropdown() {
  const fetchTeams = useFetchTeams();
  const { startDate, endDate } = useTeamsSettings();
  const status = useTeamsStatus();
  const { activeFilterCount, hasActiveFilter } = useActiveTeamsFilters();

  const onPeriodChange = async (range: DateRange | undefined) => {
    const startDate = formatDate(range?.from);
    const endDate = formatDate(range?.to);

    await fetchTeams({
      startDate,
      endDate,
    });
  };

  const onClearClick = async () => {
    await fetchTeams(defaultSettings.teams);
  };

  return (
    <DropdownFilter
      activeFilterCount={activeFilterCount}
      footer={
        <FilterFooter hasActiveFilter={hasActiveFilter} onClearClick={onClearClick}>
          {status === Status.Success && <TeamCount />}
        </FilterFooter>
      }
    >
      <div className="flex">
        <div className="flex flex-col p-8">
          <PeriodFilter startDate={startDate} endDate={endDate} onRangeChange={onPeriodChange} />
        </div>
      </div>
    </DropdownFilter>
  );
}
