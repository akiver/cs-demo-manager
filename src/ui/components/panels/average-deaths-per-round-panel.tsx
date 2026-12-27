import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';

type Props = {
  averageDeathsPerRound: number;
};

export function AverageDeathsPerRoundPanel({ averageDeathsPerRound }: Props) {
  const formatDecimal = useFormatDecimal();

  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">Average deaths/round</Trans>
          </PanelTitle>
          <PanelBigValue>{formatDecimal(averageDeathsPerRound, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
