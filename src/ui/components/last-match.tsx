import React from 'react';
import clsx from 'clsx';
import { Link } from '@tanstack/react-router';
import type { LastMatch as Match } from 'csdm/common/types/last-match';
import { buildMatchLink } from 'csdm/ui/links';
import { useFormatDate } from 'csdm/ui/hooks/use-format-date';
import { useFormatFullDate } from 'csdm/ui/hooks/use-format-full-date';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { useGetMapThumbnailSrc } from 'csdm/ui/maps/use-get-map-thumbnail-src';
import { getTeamScores } from 'csdm/ui/components/matches/matches-focus';
import { MatchResult } from 'csdm/ui/components/matches/match-result';
import { getTeamScoreClassName } from 'csdm/ui/styles/get-team-score-class-name';

type Props = {
  match: Match;
};

export function LastMatch({ match }: Props) {
  const formatDate = useFormatDate();
  const formatFullDate = useFormatFullDate();
  const getMapThumbnailSrc = useGetMapThumbnailSrc();
  const focusScores = getTeamScores(match, match.focusTeamName);
  const { score, opponentScore } = focusScores ?? { score: match.teamAScore, opponentScore: match.teamBScore };

  return (
    <Link
      className="col-span-4 grid grid-cols-subgrid items-center rounded-4 p-4 tabular-nums hover:bg-gray-200"
      {...buildMatchLink(match.checksum)}
    >
      <div className="min-w-16 text-center">
        {focusScores !== undefined && <MatchResult score={score} opponentScore={opponentScore} />}
      </div>
      <div
        className={clsx(
          'grid grid-cols-[1fr_auto_1fr] gap-x-4',
          focusScores !== undefined && getTeamScoreClassName(score, opponentScore),
        )}
      >
        <p className="text-end">{score}</p>
        <p>:</p>
        <p>{opponentScore}</p>
      </div>
      <div className="flex min-w-0 items-center gap-x-8">
        <img className="w-48 flex-none rounded-4" src={getMapThumbnailSrc(match.mapName, match.game)} alt="" />
        <p className="truncate" title={match.mapName}>
          {match.mapName}
        </p>
      </div>
      <Tooltip content={formatFullDate(match.date)}>
        <p className="w-fit whitespace-nowrap text-gray-800">
          {formatDate(match.date, {
            hour: undefined,
            minute: undefined,
            second: undefined,
          })}
        </p>
      </Tooltip>
    </Link>
  );
}
