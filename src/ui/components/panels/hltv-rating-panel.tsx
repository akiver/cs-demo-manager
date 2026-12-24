import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';

type Props = {
  hltvRating: number;
};

export function HltvRatingPanel({ hltvRating }: Props) {
  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HLTV 1.0</Trans>
          </PanelTitle>
          <PanelBigValue>{roundNumber(hltvRating, 2)}</PanelBigValue>
        </>
      }
    />
  );
}
