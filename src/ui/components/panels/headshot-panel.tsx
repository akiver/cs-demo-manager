import React from 'react';
import { Plural, Trans } from '@lingui/react/macro';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';

type Props = {
  headshotPercentage: number;
  headshotCount: number;
  comparison?: PanelComparisonProps;
};

export function HeadshotPanel({ headshotPercentage, headshotCount, comparison }: Props) {
  const formatNumber = useFormatNumber();

  return (
    <Panel
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HS%</Trans>
          </PanelTitle>
          <PanelBigValue
            caption={<Plural value={headshotCount} one="# headshot" other="# headshots" />}
            comparison={comparison}
          >
            {`${formatNumber(roundNumber(headshotPercentage, 1))}%`}
          </PanelBigValue>
        </>
      }
    />
  );
}
