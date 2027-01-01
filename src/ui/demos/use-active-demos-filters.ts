import { areArraysValuesTheSame } from 'csdm/common/array/are-arrays-values-the-same';
import { useDemosSettings } from 'csdm/ui/settings/use-demos-settings';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { isSourcesFilterActive } from './is-sources-filter-active';

export function useActiveDemosFilters() {
  const { sources, types, games, tagIds, startDate, endDate, analysisStatuses } = useDemosSettings();

  const hasActiveSourcesFilter = isSourcesFilterActive(sources);
  const hasActiveTypesFilter = !areArraysValuesTheSame(defaultSettings.demos.types, types);
  const hasActiveGamesFilter = !areArraysValuesTheSame(defaultSettings.demos.games, games);
  const hasActiveTagsFilter = !areArraysValuesTheSame(defaultSettings.demos.tagIds, tagIds);
  const hasActivePeriodFilter =
    defaultSettings.demos.startDate !== startDate || defaultSettings.demos.endDate !== endDate;
  const hasActiveAnalysisStatusesFilter = !areArraysValuesTheSame(
    defaultSettings.demos.analysisStatuses,
    analysisStatuses,
  );

  const activeFilterCount = [
    hasActiveSourcesFilter,
    hasActiveTypesFilter,
    hasActiveGamesFilter,
    hasActiveTagsFilter,
    hasActivePeriodFilter,
    hasActiveAnalysisStatusesFilter,
  ].filter(Boolean).length;

  return {
    activeFilterCount,
    hasActiveFilter: activeFilterCount > 0,
    hasActiveSourcesFilter,
    hasActiveTagsFilter,
    hasActiveTypesFilter,
    hasActiveGamesFilter,
    hasActiveAnalysisStatusesFilter,
  };
}
