import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { Panel, PanelRow, PanelTitle, PanelValue } from 'csdm/ui/components/panel';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { QuestionIcon } from 'csdm/ui/icons/question-icon';
import { roundNumber } from 'csdm/common/math/round-number';
import { roundNumberPercentage } from 'csdm/common/math/round-number-percentage';

type RowProps = {
  label: ReactNode;
  tooltip?: ReactNode;
  children: ReactNode;
};

function Row({ label, tooltip, children }: RowProps) {
  const row = (
    <PanelRow>
      <div className="flex items-center gap-x-4">
        <p>{label}</p>
        {tooltip !== undefined && <QuestionIcon height={10} />}
      </div>
      <PanelValue>{children}</PanelValue>
    </PanelRow>
  );

  if (tooltip === undefined) {
    return row;
  }

  return (
    <Tooltip content={tooltip}>
      <div>{row}</div>
    </Tooltip>
  );
}

type Props = {
  player: MatchPlayer;
};

export function OpeningDuelsPanel({ player }: Props) {
  const { firstKillCount, firstDeathCount } = player;
  const duelCount = firstKillCount + firstDeathCount;

  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Opening duels</Trans>
        </PanelTitle>
      }
    >
      <Row label={<Trans context="Panel label">First kills</Trans>}>{firstKillCount}</Row>
      <Row label={<Trans context="Panel label">First deaths</Trans>}>{firstDeathCount}</Row>
      <Row label={<Trans context="Panel label">Success</Trans>}>
        {duelCount === 0 ? '-' : `${roundNumberPercentage(firstKillCount / duelCount)}%`}
      </Row>
      <Row
        label={<Trans context="Panel label">First trade kills</Trans>}
        tooltip={<Trans>Opening kills that revenged a teammate who died within the last 5 seconds</Trans>}
      >
        {player.firstTradeKillCount}
      </Row>
      <Row
        label={<Trans context="Panel label">First trade deaths</Trans>}
        tooltip={<Trans>Opening deaths revenged by a teammate within 5 seconds</Trans>}
      >
        {player.firstTradeDeathCount}
      </Row>
    </Panel>
  );
}

export function TradesPanel({ player }: Props) {
  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Trades</Trans>
        </PanelTitle>
      }
    >
      <Row
        label={<Trans context="Panel label">Trade kills</Trans>}
        tooltip={<Trans>Kills that revenged a teammate who died within the last 5 seconds</Trans>}
      >
        {player.tradeKillCount}
      </Row>
      <Row
        label={<Trans context="Panel label">Trade deaths</Trans>}
        tooltip={<Trans>Deaths revenged by a teammate within 5 seconds</Trans>}
      >
        {player.tradeDeathCount}
      </Row>
    </Panel>
  );
}

export function ClutchesWonPanel({ player }: Props) {
  const situations = [
    { label: '1v1', count: player.vsOneCount, wonCount: player.vsOneWonCount },
    { label: '1v2', count: player.vsTwoCount, wonCount: player.vsTwoWonCount },
    { label: '1v3', count: player.vsThreeCount, wonCount: player.vsThreeWonCount },
    { label: '1v4', count: player.vsFourCount, wonCount: player.vsFourWonCount },
    { label: '1v5', count: player.vsFiveCount, wonCount: player.vsFiveWonCount },
  ];

  return (
    <Panel
      header={
        <Tooltip content={<Trans>Clutches won out of the clutches played</Trans>}>
          <div className="flex items-center gap-x-4">
            <PanelTitle>
              <Trans context="Panel title">Clutches won</Trans>
            </PanelTitle>
            <QuestionIcon height={10} />
          </div>
        </Tooltip>
      }
    >
      {situations.map(({ label, count, wonCount }) => (
        <Row key={label} label={label}>
          {count === 0 ? '-' : `${wonCount}/${count}`}
        </Row>
      ))}
    </Panel>
  );
}

export function UtilityDamagePanel({ player }: Props) {
  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Utility damage</Trans>
        </PanelTitle>
      }
    >
      <Row label={<Trans context="Panel label">Total</Trans>}>{player.utilityDamage}</Row>
      <Row label={<Trans context="Panel label">Per round</Trans>}>
        {roundNumber(player.averageUtilityDamagePerRound, 1)}
      </Row>
    </Panel>
  );
}

export function SpecialKillsPanel({ player }: Props) {
  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Special kills</Trans>
        </PanelTitle>
      }
    >
      <Row label={<Trans context="Panel label">Wallbang kills</Trans>}>{player.wallbangKillCount}</Row>
      <Row label={<Trans context="Panel label">Collateral kills</Trans>}>{player.collateralKillCount}</Row>
      <Row label={<Trans context="Panel label">No-scope kills</Trans>}>{player.noScopeKillCount}</Row>
    </Panel>
  );
}
