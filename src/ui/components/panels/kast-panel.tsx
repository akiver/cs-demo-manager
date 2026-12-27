import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';

type Props = {
  kast: number;
  comparison?: PanelComparisonProps;
};

export function KastPanel({ kast, comparison }: Props) {
  const formatNumber = useFormatNumber();

  return (
    <Panel
      header={
        <>
          <PanelTitle
            tooltip={
              <p className="max-w-300">
                <Trans>Percentage of rounds in which the player got a kill, an assist, survived or was traded</Trans>
              </p>
            }
          >
            <Trans context="Panel title">KAST</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>{`${formatNumber(roundNumber(kast, 1))}%`}</PanelBigValue>
        </>
      }
    />
  );
}
