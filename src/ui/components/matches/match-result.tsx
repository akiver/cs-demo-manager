import React from 'react';
import { useLingui } from '@lingui/react/macro';
import { getTeamScoreClassName } from 'csdm/ui/styles/get-team-score-class-name';

type Props = {
  score: number;
  opponentScore: number;
};

export function MatchResult({ score, opponentScore }: Props) {
  const { t } = useLingui();

  let result: string;
  if (score === opponentScore) {
    result = t({ context: 'Match result tie', message: 'T' });
  } else if (score > opponentScore) {
    result = t({ context: 'Match result win', message: 'W' });
  } else {
    result = t({ context: 'Match result loss', message: 'L' });
  }

  return <p className={getTeamScoreClassName(score, opponentScore)}>{result}</p>;
}
