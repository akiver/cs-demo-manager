import React from 'react';
import { Plural, Trans } from '@lingui/react/macro';
import { usePlayer } from '../use-player';
import { useFormatPeriod } from 'csdm/ui/hooks/use-format-period';

export function ComparisonCaption() {
  const { previousPeriod } = usePlayer();
  const formatPeriod = useFormatPeriod();

  if (previousPeriod === undefined) {
    return null;
  }

  const period = formatPeriod(previousPeriod);
  const matchCount = previousPeriod.player?.matchCount ?? 0;

  return (
    <p className="selectable text-caption text-gray-700">
      {matchCount === 0 ? (
        <Trans>No matches to compare with in {period}</Trans>
      ) : (
        <Trans>
          Compared with {period} (<Plural value={matchCount} one="# match" other="# matches" />)
        </Trans>
      )}
    </p>
  );
}
