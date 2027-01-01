import { areArraysValuesTheSame } from 'csdm/common/array/are-arrays-values-the-same';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { isSourcesFilterActive } from 'csdm/ui/demos/is-sources-filter-active';
import { usePlayerProfileSettings } from '../settings/use-player-profile-settings';

export function useActivePlayerFilters(availableSources?: DemoSource[]) {
  const {
    demoSources,
    games,
    gameModes,
    demoTypes,
    ranking,
    tagIds,
    maxRounds,
    onlyWithBannedPlayers,
    startDate,
    endDate,
  } = usePlayerProfileSettings();

  const hasActiveSourcesFilter = isSourcesFilterActive(demoSources, availableSources);
  const hasActiveGamesFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.games, games);
  const hasActiveGameModesFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.gameModes, gameModes);
  const hasActiveDemoTypesFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.demoTypes, demoTypes);
  const hasActiveTagsFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.tagIds, tagIds);
  const hasActiveGameLengthFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.maxRounds, maxRounds);
  const hasActiveRankingFilter = defaultSettings.playerProfile.ranking !== ranking;
  const hasActivePeriodFilter =
    defaultSettings.playerProfile.startDate !== startDate || defaultSettings.playerProfile.endDate !== endDate;

  const activeFilterCount = [
    hasActiveSourcesFilter,
    hasActiveGamesFilter,
    hasActiveGameModesFilter,
    hasActiveDemoTypesFilter,
    hasActiveTagsFilter,
    hasActiveGameLengthFilter,
    hasActiveRankingFilter,
    onlyWithBannedPlayers,
  ].filter(Boolean).length;

  return {
    activeFilterCount,
    hasActiveFilter: activeFilterCount > 0,
    hasActivePeriodFilter,
    hasActiveSourcesFilter,
    hasActiveGamesFilter,
    hasActiveDemoTypesFilter,
    hasActiveGameModesFilter,
    hasActiveTagsFilter,
    hasActiveGameLengthFilter,
  };
}
