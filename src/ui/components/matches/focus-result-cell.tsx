import React from 'react';
import type { MatchTable } from 'csdm/common/types/match-table';
import type { CellProps } from 'csdm/ui/components/table/table-types';
import { getFocusScores } from './matches-focus';
import { useMatchesFocus } from './matches-focus-context';
import { MatchResult } from './match-result';

type Props = CellProps<MatchTable>;

export function FocusResultCell({ data: match }: Props) {
  const focus = useMatchesFocus();
  const scores = getFocusScores(match, focus);
  if (scores === undefined) {
    return null;
  }

  return <MatchResult score={scores.score} opponentScore={scores.opponentScore} />;
}
