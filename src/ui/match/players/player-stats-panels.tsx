import React, { type ReactNode } from 'react';
import { Plural, Trans } from '@lingui/react/macro';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import {
  Panel,
  PanelBigValue,
  PanelRow,
  PanelTitle,
  PanelValue,
  type PanelComparisonProps,
} from 'csdm/ui/components/panel';
import { useLocale } from 'csdm/ui/settings/ui/use-locale';
import { TermTooltip } from 'csdm/ui/components/term-tooltip';
import { roundNumber } from 'csdm/common/math/round-number';
import { roundNumberPercentage } from 'csdm/common/math/round-number-percentage';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

type RowProps = {
  label: ReactNode;
  tooltip?: ReactNode;
  children: ReactNode;
};

function Row({ label, tooltip, children }: RowProps) {
  return (
    <PanelRow>
      {tooltip === undefined ? <p>{label}</p> : <TermTooltip content={tooltip}>{label}</TermTooltip>}
      <PanelValue>{children}</PanelValue>
    </PanelRow>
  );
}

type Props = {
  player: MatchPlayer;
};

function useFormatAverage(fractionDigits: number) {
  const locale = useLocale();
  // Keep the trailing zeros so that 0.96, which is rounded to 1.0, doesn't read as an integer.
  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

  return (average: number) => {
    return formatter.format(average);
  };
}

type ComparedProps = Props & {
  comparison: PanelComparisonProps | undefined;
};

export function KillsDeathsPanel({ player, comparison }: ComparedProps) {
  const { killCount, deathCount, assistCount } = player;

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
                {`${killCount} / ${deathCount} / ${assistCount}`}
              </TermTooltip>
            }
            comparison={comparison}
          >
            {roundNumber(player.killDeathRatio, 2).toFixed(2)}
          </PanelBigValue>
        </>
      }
    />
  );
}

export function KillsPerRoundPanel({ player, comparison }: ComparedProps) {
  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average kills per round</Trans>}>
            <Trans context="Panel title">KPR</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>
            {roundNumber(player.averageKillsPerRound, 2).toFixed(2)}
          </PanelBigValue>
        </>
      }
    />
  );
}

export function DeathsPerRoundPanel({ player, comparison }: ComparedProps) {
  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Average deaths per round</Trans>}>
            <Trans context="Panel title">DPR</Trans>
          </PanelTitle>
          <PanelBigValue comparison={comparison}>
            {roundNumber(player.averageDeathsPerRound, 2).toFixed(2)}
          </PanelBigValue>
        </>
      }
    />
  );
}

export function HeadshotsPanel({ player, comparison }: ComparedProps) {
  const { headshotCount } = player;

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
            {`${roundNumber(player.headshotPercentage, 1)}%`}
          </PanelBigValue>
        </>
      }
    />
  );
}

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
      <Row label={<Trans context="Panel label">Win rate</Trans>}>
        {duelCount === 0 ? EMPTY_VALUE : `${roundNumberPercentage(firstKillCount / duelCount)}%`}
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
      <Row
        label={<Trans context="Panel label">First trade kills</Trans>}
        tooltip={<Trans>Kills that revenged the first death of the round within 5 seconds</Trans>}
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

export function UtilityDamagePanel({ player, comparison }: ComparedProps) {
  const formatAverage = useFormatAverage(1);
  const roundedAverage = formatAverage(player.averageUtilityDamagePerRound);

  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<Trans>Damage done to enemies with grenades</Trans>}>
            <Trans context="Panel title">Utility damage</Trans>
          </PanelTitle>
          <PanelBigValue caption={<Trans context="Panel label">{roundedAverage}/round</Trans>} comparison={comparison}>
            {player.utilityDamage}
          </PanelBigValue>
        </>
      }
    />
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
