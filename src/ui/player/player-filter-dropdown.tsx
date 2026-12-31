import React from 'react';
import type { DemoSource, DemoType, Game, GameMode } from 'csdm/common/types/counter-strike';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { BannedPlayersFilter } from 'csdm/ui/components/dropdown-filter/banned-players-filter';
import { FilterSeparator } from 'csdm/ui/components/dropdown-filter/filter-separator';
import { usePlayerProfileSettings } from 'csdm/ui/settings/use-player-profile-settings';
import { useFetchPlayer } from './use-fetch-player';
import type { RankingFilter } from 'csdm/common/types/ranking-filter';
import { SourcesFilter } from 'csdm/ui/components/dropdown-filter/sources-filter';
import { GameModesFilter } from 'csdm/ui/components/dropdown-filter/game-modes-filter';
import { TagsFilter } from 'csdm/ui/components/dropdown-filter/tags-filter';
import { RankingSelect } from 'csdm/ui/components/dropdown-filter/ranking-select';
import { MatchLengthFilter } from 'csdm/ui/components/dropdown-filter/match-length-filter';
import { useActivePlayerFilters } from './use-active-player-filters';
import { DemoTypesFilter } from '../components/dropdown-filter/demo-types-filter';
import { GameFilter } from '../components/dropdown-filter/game-filter';

export function PlayerFilterDropdown() {
  const { demoSources, games, gameModes, ranking, tagIds, maxRounds, demoTypes, onlyWithBannedPlayers } =
    usePlayerProfileSettings();
  const fetchPlayer = useFetchPlayer();
  const {
    activeFilterCount,
    hasActiveGamesFilter,
    hasActiveSourcesFilter,
    hasActiveTagsFilter,
    hasActiveGameModesFilter,
    hasActiveGameLengthFilter,
    hasActiveDemoTypesFilter,
  } = useActivePlayerFilters();

  const onGamesChange = async (games: Game[]) => {
    await fetchPlayer({
      games,
    });
  };
  const onSourcesChange = async (sources: DemoSource[]) => {
    await fetchPlayer({
      demoSources: sources,
    });
  };
  const onGameModesChange = async (modes: GameMode[]) => {
    await fetchPlayer({
      gameModes: modes,
    });
  };
  const onTagsChange = async (tagIds: string[]) => {
    await fetchPlayer({
      tagIds,
    });
  };
  const onRankingChange = async (ranking: RankingFilter) => {
    await fetchPlayer({
      ranking,
    });
  };
  const onMatchLengthChange = async (maxRounds: number[]) => {
    await fetchPlayer({
      maxRounds,
    });
  };
  const onDemoTypesChange = async (demoTypes: DemoType[]) => {
    await fetchPlayer({
      demoTypes,
    });
  };
  const onBannedPlayersChange = async (onlyWithBannedPlayers: boolean) => {
    await fetchPlayer({
      onlyWithBannedPlayers,
    });
  };

  return (
    <DropdownFilter activeFilterCount={activeFilterCount}>
      <div className="w-[424px]">
        <div className="p-8">
          <SourcesFilter
            selectedSources={demoSources}
            onChange={onSourcesChange}
            hasActiveFilter={hasActiveSourcesFilter}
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
          <RankingSelect selectedRanking={ranking} onChange={onRankingChange} />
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
