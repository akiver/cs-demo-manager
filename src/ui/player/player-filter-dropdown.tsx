import React from 'react';
import { Plural } from '@lingui/react/macro';
import type { DemoSource, DemoType, Game, GameMode } from 'csdm/common/types/counter-strike';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { FilterFooter } from 'csdm/ui/components/dropdown-filter/filter-footer';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { Status } from 'csdm/common/types/status';
import { usePlayerState } from './use-player-state';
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
import { usePlayerMatchesSources } from './use-player-matches-sources';
import { useActivePlayerFilters } from './use-active-player-filters';
import { DemoTypesFilter } from '../components/dropdown-filter/demo-types-filter';
import { GameFilter } from '../components/dropdown-filter/game-filter';

export function PlayerFilterDropdown() {
  const { status, player } = usePlayerState();
  const matchCount = status === Status.Success ? player?.matchCount : undefined;
  const {
    demoSources,
    games,
    gameModes,
    ranking,
    tagIds,
    maxRounds,
    demoTypes,
    onlyWithBannedPlayers,
    startDate,
    endDate,
    comparisonPeriod,
  } = usePlayerProfileSettings();
  const fetchPlayer = useFetchPlayer();
  const matchesSources = usePlayerMatchesSources();
  const {
    activeFilterCount,
    hasActiveFilter,
    hasActiveGamesFilter,
    hasActiveSourcesFilter,
    hasActiveTagsFilter,
    hasActiveGameModesFilter,
    hasActiveGameLengthFilter,
    hasActiveDemoTypesFilter,
  } = useActivePlayerFilters(matchesSources);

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

  const onClearClick = async () => {
    // The periods have their own menu, so they are not cleared with the filters of this one.
    await fetchPlayer({
      ...defaultSettings.playerProfile,
      startDate,
      endDate,
      comparisonPeriod,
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
