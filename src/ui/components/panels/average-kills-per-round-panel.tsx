import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';

type Props = {
  averageKillsPerRound: number;
  comparison?: PanelComparisonProps;
};

export function AverageKillsPerRoundPanel({ averageKillsPerRound, comparison }: Props) {
  const formatDecimal = useFormatDecimal();
  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average kills per round</Trans>}>
            <Trans context="Panel title">KPR</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>{formatDecimal(averageKillsPerRound, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
