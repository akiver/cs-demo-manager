import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';

type Props = {
  averageKillsPerRound: number;
};

export function AverageKillsPerRoundPanel({ averageKillsPerRound }: Props) {
  const formatDecimal = useFormatDecimal();

  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">Average kills/round</Trans>
          </PanelTitle>
          <PanelBigValue>{formatDecimal(averageKillsPerRound, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
