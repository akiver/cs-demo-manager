import React from 'react';
import { Trans } from '@lingui/react/macro';
import { roundNumber } from 'csdm/common/math/round-number';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';

type Props = {
  averageDamagePerRound: number;
  comparison?: PanelComparisonProps;
};

export function AverageDamagesPerRoundPanel({ averageDamagePerRound, comparison }: Props) {
  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average damage done to enemies per round</Trans>}>
            <Trans context="Panel title">ADR</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>{roundNumber(averageDamagePerRound, 1)}</PanelBigValue>
        </>
      }
    />
  );
}
