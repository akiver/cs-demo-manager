import React from 'react';
import { TeamNumber } from 'csdm/common/types/counter-strike';
import { useDispatch } from 'csdm/ui/store/use-dispatch';
import type { ValvePlayer } from 'csdm/common/types/valve-match';
import { useMatches } from './use-matches';
import { useSelectedMatchId } from './use-selected-match-id';
import { useCurrentSteamId } from './use-current-steamid';
import { matchSelected } from './valve-actions';
import { ValveMatchResult } from 'csdm/common/types/valve-match';
import { MatchResult } from '../match-result';
import { MatchEntry } from '../sidebar/match-entry';

function getMatchResultForPlayerFromMatchResult(
  matchResult: ValveMatchResult,
  player: ValvePlayer | undefined,
): MatchResult {
  if (player === undefined) {
    return MatchResult.Unplayed;
  }

  if (matchResult === ValveMatchResult.Tied) {
    return MatchResult.Tied;
  }

  const { startMatchTeamNumber } = player;
  if (matchResult === ValveMatchResult.TWon && startMatchTeamNumber === TeamNumber.CT) {
    return MatchResult.Victory;
  }

  if (matchResult === ValveMatchResult.CTWon && startMatchTeamNumber === TeamNumber.T) {
    return MatchResult.Victory;
  }

  return MatchResult.Defeat;
}

export function Sidebar() {
  const matches = useMatches();
  const selectedMatchId = useSelectedMatchId();
  const currentSteamId = useCurrentSteamId();
  const dispatch = useDispatch();

  return (
    <div className="min-w-fit overflow-auto border-r border-r-gray-300">
      {matches.map((match) => {
        const playerLoggedOnSteam = match.players.find((player) => player.steamId === currentSteamId);
        const result = getMatchResultForPlayerFromMatchResult(match.result, playerLoggedOnSteam);

        let firstTeamScore = match.scoreTeamStartedCT;
        let secondTeamScore = match.scoreTeamStartedT;
        let firstTeamSide: TeamNumber = TeamNumber.CT;
        let secondTeamSide: TeamNumber = TeamNumber.T;
        if (playerLoggedOnSteam !== undefined) {
          const hasPlayerStartedAsCT = playerLoggedOnSteam.startMatchTeamNumber === TeamNumber.CT;
          if (hasPlayerStartedAsCT) {
            firstTeamScore = match.scoreTeamStartedCT;
            secondTeamScore = match.scoreTeamStartedT;
            firstTeamSide = TeamNumber.CT;
            secondTeamSide = TeamNumber.T;
          } else {
            firstTeamScore = match.scoreTeamStartedT;
            secondTeamScore = match.scoreTeamStartedCT;
            firstTeamSide = TeamNumber.T;
            secondTeamSide = TeamNumber.CT;
          }
        }

        return (
          <MatchEntry
            key={match.id}
            mapName={match.mapName}
            game={match.game}
            date={match.date}
            firstTeamScore={firstTeamScore}
            secondTeamScore={secondTeamScore}
            firstTeamSide={firstTeamSide}
            secondTeamSide={secondTeamSide}
            duration={match.durationInSeconds}
            isSelected={selectedMatchId === match.id}
            selectMatch={() => {
              dispatch(matchSelected({ matchId: match.id }));
            }}
            result={result}
            downloadStatus={match.downloadStatus}
          />
        );
      })}
    </div>
  );
}
