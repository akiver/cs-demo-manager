import React from 'react';
import { Plural } from '@lingui/react/macro';
import type { DemoSource, DemoType, Game, GameMode } from 'csdm/common/types/counter-strike';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { FilterFooter } from 'csdm/ui/components/dropdown-filter/filter-footer';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { Status } from 'csdm/common/types/status';
import { useTeamState } from './use-team-state';
import { BannedPlayersFilter } from 'csdm/ui/components/dropdown-filter/banned-players-filter';
import { FilterSeparator } from 'csdm/ui/components/dropdown-filter/filter-separator';
import { useTeamProfileSettings } from '../settings/use-team-profile-settings';
import { useFetchTeam } from './use-fetch-team';
import { SourcesFilter } from 'csdm/ui/components/dropdown-filter/sources-filter';
import { GameModesFilter } from 'csdm/ui/components/dropdown-filter/game-modes-filter';
import { TagsFilter } from 'csdm/ui/components/dropdown-filter/tags-filter';
import { MatchLengthFilter } from 'csdm/ui/components/dropdown-filter/match-length-filter';
import { useTeamMatchesSources } from './use-team-matches-sources';
import { useActiveTeamFilters } from './use-active-team-filters';
import { DemoTypesFilter } from '../components/dropdown-filter/demo-types-filter';
import { GameFilter } from '../components/dropdown-filter/game-filter';

export function TeamFilterDropdown() {
  const { status, team } = useTeamState();
  const matchCount = status === Status.Success ? team?.matchCount : undefined;
  const { demoSources, games, gameModes, tagIds, maxRounds, demoTypes, onlyWithBannedPlayers, startDate, endDate } =
    useTeamProfileSettings();
  const fetchTeam = useFetchTeam();
  const matchesSources = useTeamMatchesSources();
  const {
    activeFilterCount,
    hasActiveFilter,
    hasActiveGamesFilter,
    hasActiveSourcesFilter,
    hasActiveTagsFilter,
    hasActiveGameModesFilter,
    hasActiveGameLengthFilter,
    hasActiveDemoTypesFilter,
  } = useActiveTeamFilters(matchesSources);

  const onGamesChange = async (games: Game[]) => {
    await fetchTeam({
      games,
    });
  };
  const onSourcesChange = async (sources: DemoSource[]) => {
    await fetchTeam({
      demoSources: sources,
    });
  };
  const onGameModesChange = async (modes: GameMode[]) => {
    await fetchTeam({
      gameModes: modes,
    });
  };
  const onTagsChange = async (tagIds: string[]) => {
    await fetchTeam({
      tagIds,
    });
  };
  const onMatchLengthChange = async (maxRounds: number[]) => {
    await fetchTeam({
      maxRounds,
    });
  };
  const onDemoTypesChange = async (demoTypes: DemoType[]) => {
    await fetchTeam({
      demoTypes,
    });
  };
  const onBannedPlayersChange = async (onlyWithBannedPlayers: boolean) => {
    await fetchTeam({
      onlyWithBannedPlayers,
    });
  };

  const onClearClick = async () => {
    // The period has its own menu, so it is not cleared with the filters of this one.
    await fetchTeam({
      ...defaultSettings.teamProfile,
      startDate,
      endDate,
    });
  };

  return (
    <DropdownFilter
      activeFilterCount={activeFilterCount}
      footer={
        <FilterFooter hasActiveFilter={hasActiveFilter} onClearClick={onClearClick}>
          {matchCount !== undefined && (
            <p className="selectable">
              <Plural value={matchCount} one="# match" other="# matches" />
            </p>
          )}
        </FilterFooter>
      }
    >
      <div className="w-[424px]">
        <div className="p-8">
          <SourcesFilter
            selectedSources={demoSources}
            onChange={onSourcesChange}
            hasActiveFilter={hasActiveSourcesFilter}
            availableSources={matchesSources}
          />
        </div>
        <FilterSeparator />
        <div className="p-8">
          <GameModesFilter
            selectedGameModes={gameModes}
            onChange={onGameModesChange}
            hasActiveFilter={hasActiveGameModesFilter}
          />
        </div>
        <FilterSeparator />
        <div className="p-8">
          <TagsFilter selectedTagIds={tagIds} onChange={onTagsChange} hasActiveFilter={hasActiveTagsFilter} />
        </div>
        <FilterSeparator />
        <div className="p-8">
          <MatchLengthFilter
            selectedMaxRounds={maxRounds}
            onChange={onMatchLengthChange}
            hasActiveFilter={hasActiveGameLengthFilter}
          />
        </div>
        <FilterSeparator />
        <div className="p-8">
          <DemoTypesFilter
            selectedTypes={demoTypes}
            onChange={onDemoTypesChange}
            hasActiveFilter={hasActiveDemoTypesFilter}
          />
        </div>
        <FilterSeparator />
        <div className="p-8">
          <GameFilter selectedGames={games} onChange={onGamesChange} hasActiveFilter={hasActiveGamesFilter} />
        </div>
        <FilterSeparator />
        <div className="p-8">
          <BannedPlayersFilter isSelected={onlyWithBannedPlayers} onChange={onBannedPlayersChange} />
        </div>
      </div>
    </DropdownFilter>
  );
}
