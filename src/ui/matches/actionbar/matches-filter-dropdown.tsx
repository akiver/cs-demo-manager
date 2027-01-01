import React from 'react';
import type { DemoSource, DemoType, Game, GameMode } from 'csdm/common/types/counter-strike';
import { DropdownFilter } from 'csdm/ui/components/dropdown-filter/dropdown-filter';
import { SourcesFilter } from 'csdm/ui/components/dropdown-filter/sources-filter';
import { TagsFilter } from 'csdm/ui/components/dropdown-filter/tags-filter';
import { GameModesFilter } from 'csdm/ui/components/dropdown-filter/game-modes-filter';
import { RankingSelect } from 'csdm/ui/components/dropdown-filter/ranking-select';
import { PeriodFilter } from 'csdm/ui/components/dropdown-filter/period-filter';
import { FilterFooter } from 'csdm/ui/components/dropdown-filter/filter-footer';
import { FilterSeparator } from 'csdm/ui/components/dropdown-filter/filter-separator';
import { RankingFilter } from 'csdm/common/types/ranking-filter';
import { useMatchesLoaded } from 'csdm/ui/matches/use-matches-loaded';
import { useFetchMatches } from 'csdm/ui/matches/use-fetch-matches';
import { useMatchesDates } from 'csdm/ui/matches/use-matches-dates';
import { useMatchesSources } from 'csdm/ui/matches/use-matches-sources';
import { formatDate, type DateRange } from 'csdm/common/date/date-range';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { MatchCount } from 'csdm/ui/matches/table/match-count';
import { useActiveMatchesFilters } from '../use-active-matches-filters';
import { MatchLengthFilter } from 'csdm/ui/components/dropdown-filter/match-length-filter';
import { useMatchesSettings } from 'csdm/ui/settings/use-matches-settings';
import { DemoTypesFilter } from 'csdm/ui/components/dropdown-filter/demo-types-filter';
import { GameFilter } from 'csdm/ui/components/dropdown-filter/game-filter';
import { BannedPlayersFilter } from 'csdm/ui/components/dropdown-filter/banned-players-filter';

export function MatchesFilterDropdown() {
  const areMatchesLoaded = useMatchesLoaded();
  const matchesSources = useMatchesSources();
  const matchDates = useMatchesDates();
  const {
    sources,
    gameModes,
    games,
    ranking,
    tagIds,
    startDate,
    endDate,
    maxRounds,
    demoTypes,
    onlyWithBannedPlayers,
  } = useMatchesSettings();
  const fetchMatches = useFetchMatches();
  const {
    activeFilterCount,
    hasActiveFilter,
    hasActiveSourcesFilter,
    hasActiveTagsFilter,
    hasActiveGameModesFilter,
    hasActiveGameLengthFilter,
    hasActiveDemoTypesFilter,
    hasActiveGamesFilter,
  } = useActiveMatchesFilters(matchesSources);

  const onSourcesChange = async (sources: DemoSource[]) => {
    await fetchMatches({
      demoSources: sources,
    });
  };
  const onGamesChange = async (games: Game[]) => {
    await fetchMatches({
      games,
    });
  };
  const onGameModesChange = async (gameModes: GameMode[]) => {
    await fetchMatches({
      gameModes,
    });
  };
  const onTagsChange = async (tagIds: string[]) => {
    await fetchMatches({
      tagIds,
    });
  };
  const onRankingChange = async (ranking: RankingFilter) => {
    await fetchMatches({
      ranking,
    });
  };
  const onMatchLengthChanged = async (maxRounds: number[]) => {
    await fetchMatches({
      maxRounds,
    });
  };
  const onDemoTypesChanged = async (demoTypes: DemoType[]) => {
    await fetchMatches({
      demoTypes,
    });
  };
  const onBannedPlayersChange = async (onlyWithBannedPlayers: boolean) => {
    await fetchMatches({
      onlyWithBannedPlayers,
    });
  };
  const onPeriodChange = async (range: DateRange | undefined) => {
    const startDate = formatDate(range?.from);
    const endDate = formatDate(range?.to);

    await fetchMatches({
      startDate,
      endDate,
    });
  };

  const onClearClick = async () => {
    await fetchMatches(defaultSettings.matches);
  };

  return (
    <DropdownFilter
      isDisabled={!areMatchesLoaded}
      activeFilterCount={activeFilterCount}
      footer={
        <FilterFooter hasActiveFilter={hasActiveFilter} onClearClick={onClearClick}>
          {areMatchesLoaded && <MatchCount />}
        </FilterFooter>
      }
    >
      <div className="flex">
        <div className="w-[286px]">
          <div className="p-8">
            <PeriodFilter
              startDate={startDate}
              endDate={endDate}
              onRangeChange={onPeriodChange}
              matchDates={matchDates}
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
        <div className="w-[424px] border-l border-l-gray-300">
          <div className="p-8">
            <SourcesFilter
              selectedSources={sources}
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
              onChange={onMatchLengthChanged}
              hasActiveFilter={hasActiveGameLengthFilter}
            />
          </div>
          <FilterSeparator />
          <div className="p-8">
            <DemoTypesFilter
              selectedTypes={demoTypes}
              onChange={onDemoTypesChanged}
              hasActiveFilter={hasActiveDemoTypesFilter}
            />
          </div>
          <FilterSeparator />
          <div className="p-8">
            <RankingSelect selectedRanking={ranking ?? RankingFilter.All} onChange={onRankingChange} />
          </div>
        </div>
      </div>
    </DropdownFilter>
  );
}
