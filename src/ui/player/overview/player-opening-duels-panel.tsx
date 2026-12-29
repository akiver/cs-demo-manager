import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelRow, PanelTitle, PanelValue } from 'csdm/ui/components/panel';
import { usePlayer } from '../use-player';
import { WEAPONS_ICONS } from 'csdm/ui/components/weapons-icons';
import { TermTooltip } from 'csdm/ui/components/term-tooltip';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { WeaponName } from 'csdm/common/types/counter-strike';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

export function PlayerOpeningDuelsStats() {
  const player = usePlayer();
  const { successPercentage, tradePercentage, bestWeapon } = player.openingDuelsStats;
  const WeaponIcon = WEAPONS_ICONS[bestWeapon];

  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Opening duels</Trans>
        </PanelTitle>
      }
    >
      <PanelRow>
        <p>{<Trans context="Panel label">Win rate</Trans>}</p>
        <PanelValue>{successPercentage === null ? EMPTY_VALUE : `${successPercentage}%`}</PanelValue>
      </PanelRow>
      <PanelRow>
        <TermTooltip
          content={<Trans>Percentage of the lost opening duels avenged by a teammate within 5 seconds</Trans>}
        >
          <Trans context="Panel label">Traded</Trans>
        </TermTooltip>
        <PanelValue>{tradePercentage === null ? EMPTY_VALUE : `${tradePercentage}%`}</PanelValue>
      </PanelRow>
      {WeaponIcon && (
        <PanelRow>
          <p>{<Trans context="Panel label">Best weapon</Trans>}</p>
          <Tooltip content={bestWeapon}>
            <div>
              <PanelValue>
                {bestWeapon === WeaponName.Unknown ? EMPTY_VALUE : <WeaponIcon className="h-20" />}
              </PanelValue>
            </div>
          </Tooltip>
        </PanelRow>
      )}
    </Panel>
  );
}
