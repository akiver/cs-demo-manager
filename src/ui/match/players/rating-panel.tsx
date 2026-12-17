import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelTitle, PanelValue, PanelValueVariant } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';

type Props = {
  hltvRating: number;
  hltvRating2: number;
};

export function RatingPanel({ hltvRating, hltvRating2 }: Props) {
  const rating = roundNumber(hltvRating, 2);

  return (
    <Panel
      fitHeight={true}
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HLTV 2.0</Trans>
          </PanelTitle>
          <div className="flex items-baseline justify-between gap-x-8">
            <PanelValue variant={PanelValueVariant.Big}>{roundNumber(hltvRating2, 2)}</PanelValue>
            <p className="selectable text-caption">
              <Trans context="Panel label">HLTV 1.0: {rating}</Trans>
            </p>
          </div>
        </>
      }
    />
  );
}
