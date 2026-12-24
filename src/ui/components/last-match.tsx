import React from 'react';
import { Link } from 'react-router';
import type { LastMatch as Match } from 'csdm/common/types/last-match';
import { buildMatchPath } from 'csdm/ui/routes-paths';
import { useFormatDate } from 'csdm/ui/hooks/use-format-date';
import { useGetMapThumbnailSrc } from 'csdm/ui/maps/use-get-map-thumbnail-src';
import { getTeamScores } from 'csdm/ui/components/matches/matches-focus';
import { MatchResult } from 'csdm/ui/components/matches/match-result';
import { getTeamScoreClassName } from 'csdm/ui/styles/get-team-score-class-name';

type ScoreProps = {
  match: Match;
};

function Score({ match }: ScoreProps) {
  const scores = getTeamScores(match, match.focusTeamName);
  if (scores === undefined) {
    return <p>{`${match.teamAScore} : ${match.teamBScore}`}</p>;
  }

  const { score, opponentScore } = scores;

  return (
    <div className="flex gap-x-8">
      <MatchResult score={score} opponentScore={opponentScore} />
      <p className={getTeamScoreClassName(score, opponentScore)}>{`${score} : ${opponentScore}`}</p>
    </div>
  );
}

type Props = {
  match: Match;
};

export function LastMatch({ match }: Props) {
  const formatDate = useFormatDate();
  const getMapThumbnailSrc = useGetMapThumbnailSrc();

  return (
    <Link
      className="flex flex-none items-center gap-x-4 rounded-4 p-4 hover:bg-gray-200"
      to={buildMatchPath(match.checksum)}
    >
      <img className="w-[128px]" src={getMapThumbnailSrc(match.mapName, match.game)} alt="" />
      <div className="flex flex-col">
        <p>
          {formatDate(match.date, {
            hour: undefined,
            minute: undefined,
            second: undefined,
            timeZone: 'UTC',
          })}
        </p>
        <p>{match.mapName}</p>
        <Score match={match} />
      </div>
    </Link>
  );
}
