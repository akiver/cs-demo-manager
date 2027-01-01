import { areArraysValuesTheSame } from 'csdm/common/array/are-arrays-values-the-same';
import { useMatchesSettings } from 'csdm/ui/settings/use-matches-settings';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { isSourcesFilterActive } from 'csdm/ui/demos/is-sources-filter-active';

export function useActiveMatchesFilters(availableSources?: DemoSource[]) {
  const {
    sources,
    games,
    gameModes,
    ranking,
    tagIds,
    startDate,
    endDate,
    maxRounds,
    demoTypes,
    onlyWithBannedPlayers,
  } = useMatchesSettings();

  const hasActiveSourcesFilter = isSourcesFilterActive(sources, availableSources);
  const hasActiveGameModesFilter = !areArraysValuesTheSame(defaultSettings.matches.gameModes, gameModes);
  const hasActiveDemoTypesFilter = !areArraysValuesTheSame(defaultSettings.matches.demoTypes, demoTypes);
  const hasActiveGamesFilter = !areArraysValuesTheSame(defaultSettings.matches.games, games);
  const hasActiveTagsFilter = !areArraysValuesTheSame(defaultSettings.matches.tagIds, tagIds);
  const hasActiveGameLengthFilter = !areArraysValuesTheSame(defaultSettings.matches.maxRounds, maxRounds);
  const hasActiveRankingFilter = defaultSettings.matches.ranking !== ranking;
  const hasActivePeriodFilter =
    defaultSettings.matches.startDate !== startDate || defaultSettings.matches.endDate !== endDate;

  const activeFilterCount = [
    hasActiveGamesFilter,
    hasActiveSourcesFilter,
    hasActiveGameModesFilter,
    hasActiveDemoTypesFilter,
    hasActiveTagsFilter,
    hasActiveGameLengthFilter,
    hasActiveRankingFilter,
    hasActivePeriodFilter,
    onlyWithBannedPlayers,
  ].filter(Boolean).length;

  return {
    activeFilterCount,
    hasActiveFilter: activeFilterCount > 0,
    hasActiveGamesFilter,
    hasActiveSourcesFilter,
    hasActiveGameModesFilter,
    hasActiveDemoTypesFilter,
    hasActiveTagsFilter,
    hasActiveGameLengthFilter,
  };
}
