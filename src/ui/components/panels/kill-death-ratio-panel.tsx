import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';

type Props = {
  killDeathRatio: number;
};

export function KillDeathRatioPanel({ killDeathRatio }: Props) {
  const formatDecimal = useFormatDecimal();

  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">K/D</Trans>
          </PanelTitle>
          <PanelBigValue>{formatDecimal(killDeathRatio, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
