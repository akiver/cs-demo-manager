import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';

type Props = {
  hltvRating: number;
};

export function HltvRatingPanel({ hltvRating }: Props) {
  const formatDecimal = useFormatDecimal();

  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HLTV 1.0</Trans>
          </PanelTitle>
          <PanelBigValue>{formatDecimal(hltvRating, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
