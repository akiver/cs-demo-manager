import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';

type Props = {
  averageUtilityDamagePerRound: number;
  utilityDamage: number;
  comparison?: PanelComparisonProps;
};

export function UtilityDamagePanel({ averageUtilityDamagePerRound, utilityDamage, comparison }: Props) {
  const formatNumber = useFormatNumber();
  const totalDamage = formatNumber(utilityDamage);

  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average damage done to enemies with grenades per round</Trans>}>
            <Trans context="Panel title">Utility damage per round</Trans>
          </PanelTitle>
          <PanelBigValue caption={<Trans context="Panel label">{totalDamage} total</Trans>} comparison={comparison}>
            {roundNumber(averageUtilityDamagePerRound, 1)}
          </PanelBigValue>
        </>
      }
    />
  );
}
