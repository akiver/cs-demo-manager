import React from 'react';
import { WinRatePanel } from 'csdm/ui/components/panels/win-rate-panel';
import type { PanelComparisonProps } from 'csdm/ui/components/panel';
import { usePlayer } from '../use-player';

type Props = {
  comparison: PanelComparisonProps | undefined;
};

export function PlayerWinRatePanel({ comparison }: Props) {
  const { matchCount, wonMatchCount, lostMatchCount, tiedMatchCount } = usePlayer();

  return (
    <WinRatePanel
      matchCount={matchCount}
      wonMatchCount={wonMatchCount}
      lostMatchCount={lostMatchCount}
      tiedMatchCount={tiedMatchCount}
      comparison={comparison}
    />
  );
}
