import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';

type Props = {
  hltvRating2: number;
};

export function HltvRating2Panel({ hltvRating2 }: Props) {
  const formatDecimal = useFormatDecimal();

  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HLTV 2.0</Trans>
          </PanelTitle>
          <PanelBigValue>{formatDecimal(hltvRating2, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
