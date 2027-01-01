import { areArraysValuesTheSame } from 'csdm/common/array/are-arrays-values-the-same';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import type { DemoSource } from 'csdm/common/types/counter-strike';
import { isSourcesFilterActive } from 'csdm/ui/demos/is-sources-filter-active';
import { useTeamProfileSettings } from '../settings/use-team-profile-settings';

export function useActiveTeamFilters(availableSources?: DemoSource[]) {
  const { demoSources, games, gameModes, demoTypes, tagIds, maxRounds, onlyWithBannedPlayers, startDate, endDate } =
    useTeamProfileSettings();

  const hasActiveSourcesFilter = isSourcesFilterActive(demoSources, availableSources);
  const hasActiveGamesFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.games, games);
  const hasActiveGameModesFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.gameModes, gameModes);
  const hasActiveDemoTypesFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.demoTypes, demoTypes);
  const hasActiveTagsFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.tagIds, tagIds);
  const hasActiveGameLengthFilter = !areArraysValuesTheSame(defaultSettings.playerProfile.maxRounds, maxRounds);
  const hasActivePeriodFilter =
    defaultSettings.playerProfile.startDate !== startDate || defaultSettings.playerProfile.endDate !== endDate;

  const activeFilterCount = [
    hasActiveSourcesFilter,
    hasActiveGamesFilter,
    hasActiveGameModesFilter,
    hasActiveDemoTypesFilter,
    hasActiveTagsFilter,
    hasActiveGameLengthFilter,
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
