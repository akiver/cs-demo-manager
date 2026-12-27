import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';

type Props = {
  averageDeathsPerRound: number;
  comparison?: PanelComparisonProps;
};

export function AverageDeathsPerRoundPanel({ averageDeathsPerRound, comparison }: Props) {
  const formatDecimal = useFormatDecimal();
  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average deaths per round</Trans>}>
            <Trans context="Panel title">DPR</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>{formatDecimal(averageDeathsPerRound, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
