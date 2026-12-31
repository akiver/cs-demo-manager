import React from 'react';
import type { DemoSource, DemoType, Game } from 'csdm/common/types/counter-strike';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { FilterFooter } from 'csdm/ui/components/dropdown-filter/filter-footer';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { DemosCount } from 'csdm/ui/demos/table/demos-count';
import { useDemosLoaded } from 'csdm/ui/demos/use-demos-loaded';
import { FilterSeparator } from 'csdm/ui/components/dropdown-filter/filter-separator';
import { formatDate, type DateRange } from 'csdm/common/date/date-range';
import { PeriodFilter } from 'csdm/ui/components/dropdown-filter/period-filter';
import { SourcesFilter } from 'csdm/ui/components/dropdown-filter/sources-filter';
import { TagsFilter } from 'csdm/ui/components/dropdown-filter/tags-filter';
import { useActiveDemosFilters } from 'csdm/ui/demos/use-active-demos-filters';
import { useFetchDemos } from 'csdm/ui/demos/use-fetch-demos';
import { AnalysisStatusesFilter } from 'csdm/ui/components/dropdown-filter/analysis-statuses-filter';
import type { AnalysisStatusFilter } from 'csdm/common/types/analysis-status-filter';
import { useDemosSettings } from 'csdm/ui/settings/use-demos-settings';
import { DemoTypesFilter } from 'csdm/ui/components/dropdown-filter/demo-types-filter';
import { GameFilter } from 'csdm/ui/components/dropdown-filter/game-filter';

export function DemosFilterDropdown() {
  const areDemosLoaded = useDemosLoaded();
  const { sources, types, games, tagIds, startDate, endDate, analysisStatuses, updateSettings } = useDemosSettings();
  const {
    activeFilterCount,
    hasActiveFilter,
    hasActiveSourcesFilter,
    hasActiveTagsFilter,
    hasActiveTypesFilter,
    hasActiveGamesFilter,
    hasActiveAnalysisStatusesFilter,
  } = useActiveDemosFilters();
  const fetchDemos = useFetchDemos();

  const onPeriodChange = async (range: DateRange | undefined) => {
    const startDate = formatDate(range?.from);
    const endDate = formatDate(range?.to);
    await fetchDemos({
      startDate,
      endDate,
    });
  };
  const onSourcesChange = async (sources: DemoSource[]) => {
    await fetchDemos({
      sources,
    });
  };
  const onDemoTypesChange = async (types: DemoType[]) => {
    await fetchDemos({
      types,
    });
  };
  const onGamesChange = async (games: Game[]) => {
    await fetchDemos({
      games,
    });
  };
  const onAnalysisStatusesChange = async (analysisStatuses: AnalysisStatusFilter[]) => {
    await updateSettings({
      analysisStatuses,
    });
  };
  const onTagsChange = async (tagIds: string[]) => {
    await fetchDemos({
      tagIds,
    });
  };

  const onClearClick = async () => {
    // The analysis statuses are filtered in the UI, so fetching demos doesn't save them.
    await updateSettings({
      analysisStatuses: defaultSettings.demos.analysisStatuses,
    });
    await fetchDemos(defaultSettings.demos);
  };

  return (
    <DropdownFilter
      isDisabled={!areDemosLoaded}
      activeFilterCount={activeFilterCount}
      footer={
        <FilterFooter hasActiveFilter={hasActiveFilter} onClearClick={onClearClick}>
          {areDemosLoaded && <DemosCount />}
        </FilterFooter>
      }
    >
      <div className="flex">
        <div className="w-[286px]">
          <div className="p-8">
            <PeriodFilter startDate={startDate} endDate={endDate} onRangeChange={onPeriodChange} />
          </div>
          <FilterSeparator />
          <div className="p-8">
            <GameFilter selectedGames={games} onChange={onGamesChange} hasActiveFilter={hasActiveGamesFilter} />
          </div>
        </div>
        <div className="w-[424px] border-l border-l-gray-300">
          <div className="p-8">
            <SourcesFilter
              selectedSources={sources}
              onChange={onSourcesChange}
              hasActiveFilter={hasActiveSourcesFilter}
            />
          </div>
          <FilterSeparator />
          <div className="p-8">
            <TagsFilter selectedTagIds={tagIds} onChange={onTagsChange} hasActiveFilter={hasActiveTagsFilter} />
          </div>
          <FilterSeparator />
          <div className="p-8">
            <DemoTypesFilter
              selectedTypes={types}
              onChange={onDemoTypesChange}
              hasActiveFilter={hasActiveTypesFilter}
            />
          </div>
          <FilterSeparator />
          <div className="p-8">
            <AnalysisStatusesFilter
              selectedStatuses={analysisStatuses}
              onChange={onAnalysisStatusesChange}
              hasActiveFilter={hasActiveAnalysisStatusesFilter}
            />
          </div>
        </div>
      </div>
    </DropdownFilter>
  );
}
