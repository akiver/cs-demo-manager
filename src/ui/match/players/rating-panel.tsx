import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';

type Props = {
  hltvRating2: number;
  comparison: PanelComparisonProps;
};

export function RatingPanel({ hltvRating2, comparison }: Props) {
  return (
    <Panel
      header={
        <>
          <PanelTitle
            tooltip={
              <p className="max-w-300">
                <Trans>
                  Rating from HLTV made of the KAST, kills, deaths, impact and damage per round, around 1.00 for an
                  average performance
                </Trans>
              </p>
            }
          >
            <Trans context="Panel title">HLTV 2.0</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>{roundNumber(hltvRating2, 2).toFixed(2)}</PanelBigValue>
        </>
      }
    />
  );
}
