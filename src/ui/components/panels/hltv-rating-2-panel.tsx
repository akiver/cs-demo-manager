import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';

type Props = {
  hltvRating2: number;
};

export function HltvRating2Panel({ hltvRating2 }: Props) {
  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HLTV 2.0</Trans>
          </PanelTitle>
          <PanelBigValue>{roundNumber(hltvRating2, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
