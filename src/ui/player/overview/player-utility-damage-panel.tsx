import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { usePlayer } from '../use-player';

export function PlayerUtilityDamagePanel() {
  const { averageUtilityDamagePerRound, utilityDamage } = usePlayer();
  const formatNumber = useFormatNumber();
  const totalDamage = formatNumber(utilityDamage);

  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average damage done to enemies with grenades per round</Trans>}>
            <Trans context="Panel title">Utility damage per round</Trans>
          </PanelTitle>
          <PanelBigValue caption={<Trans context="Panel label">{totalDamage} total</Trans>}>
            {roundNumber(averageUtilityDamagePerRound, 1)}
          </PanelBigValue>
        </>
      }
    />
  );
}
