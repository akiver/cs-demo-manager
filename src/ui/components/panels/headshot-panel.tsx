import React from 'react';
import { Trans } from '@lingui/react/macro';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { Panel, PanelBigValue, PanelRow, PanelTitle, PanelValue } from 'csdm/ui/components/panel';

type Props = {
  headshotPercentage: number;
  headshotCount: number;
  killCount: number;
  deathCount: number;
  assistCount: number;
};

export function HeadshotPanel({ headshotPercentage, headshotCount, killCount, deathCount, assistCount }: Props) {
  const formatNumber = useFormatNumber();

  return (
    <Panel
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">HS%</Trans>
          </PanelTitle>
          <PanelBigValue>{`${formatNumber(roundNumber(headshotPercentage, 1))}%`}</PanelBigValue>
        </>
      }
    >
      <PanelRow>
        <p>
          <Trans context="Panel label">Kills</Trans>
        </p>
        <PanelValue>{killCount}</PanelValue>
      </PanelRow>
      <PanelRow>
        <p>
          <Trans context="Panel label">Deaths</Trans>
        </p>
        <PanelValue>{deathCount}</PanelValue>
      </PanelRow>
      <PanelRow>
        <p>
          <Trans context="Panel label">Assists</Trans>
        </p>
        <PanelValue>{assistCount}</PanelValue>
      </PanelRow>
      <PanelRow>
        <p>
          <Trans context="Panel label">Headshots</Trans>
        </p>
        <PanelValue>{headshotCount}</PanelValue>
      </PanelRow>
    </Panel>
  );
}
