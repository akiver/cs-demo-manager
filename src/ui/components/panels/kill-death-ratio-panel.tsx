import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';
import { TermTooltip } from 'csdm/ui/components/term-tooltip';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { useFormatDecimal } from 'csdm/ui/hooks/use-format-decimal';

type Props = {
  killDeathRatio: number;
  killCount: number;
  deathCount: number;
  assistCount: number;
  comparison?: PanelComparisonProps;
};

export function KillDeathRatioPanel({ killDeathRatio, killCount, deathCount, assistCount, comparison }: Props) {
  const formatDecimal = useFormatDecimal();
  const formatNumber = useFormatNumber();

  return (
    <Panel
      header={
        <>
          <PanelTitle>
            <Trans context="Panel title">K/D</Trans>
          </PanelTitle>
          <PanelBigValue
            caption={
              <TermTooltip content={<Trans>Kills / Deaths / Assists</Trans>}>
                {[killCount, deathCount, assistCount].map(formatNumber).join(' / ')}
              </TermTooltip>
            }
            comparison={comparison}
          >
            {formatDecimal(killDeathRatio, 2)}
          </PanelBigValue>
        </>
      }
    />
  );
}
