import React, { type ReactNode } from 'react';
import { Content } from 'csdm/ui/components/content';
import type { MapStats } from 'csdm/common/types/map-stats';
import { roundNumber } from 'csdm/common/math/round-number';
import { Message } from 'csdm/ui/components/message';
import { WinRate } from 'csdm/ui/components/panels/win-rate';
import { useGetMapThumbnailSrc } from 'csdm/ui/maps/use-get-map-thumbnail-src';
import { Panel, PanelStatRow } from 'csdm/ui/components/panel';
import { CounterTerroristIcon } from 'csdm/ui/icons/counter-terrorist-icon';
import { TerroristIcon } from 'csdm/ui/icons/terrorist-icon';
import { Plural, Trans } from '@lingui/react/macro';
import { useStatFormats } from 'csdm/ui/hooks/use-stat-formats';
import { buildStatDelta, type StatFormat } from 'csdm/ui/shared/build-stat-delta';

// With fewer matches, a single one is enough to make the difference meaningless.
const MIN_MATCH_COUNT_TO_COMPARE = 5;

function getPercentage(count: number, total: number) {
  return total === 0 ? null : roundNumber((count / total) * 100, 1);
}

function getMatchWinRate(stats: MapStats) {
  return getPercentage(stats.winCount, stats.matchCount);
}

function getRoundWinRate(stats: MapStats) {
  return getPercentage(stats.roundWinCount, stats.roundCount);
}

function getCtWinRate(stats: MapStats) {
  return getPercentage(stats.roundWinCountAsCt, stats.roundCountAsCt);
}

function getTWinRate(stats: MapStats) {
  return getPercentage(stats.roundWinCountAsT, stats.roundCountAsT);
}

type PreviousMatchesProps = {
  matchCount: number;
  canCompare: boolean;
};

function PreviousMatches({ matchCount, canCompare }: PreviousMatchesProps) {
  return (
    <div className="text-center text-caption text-gray-700">
      <p className="selectable">
        <Plural value={matchCount} _0="No previous matches" one="# previous match" other="# previous matches" />
      </p>
      {matchCount > 0 && !canCompare && (
        <p>
          <Trans>Not enough matches to compare</Trans>
        </p>
      )}
    </div>
  );
}

type EntryProps = {
  mapStats: MapStats;
  previousMapsStats: MapStats[] | undefined;
};

function MapEntry({ mapStats, previousMapsStats }: EntryProps) {
  const getMapThumbnailSrc = useGetMapThumbnailSrc();
  const { oneDecimalFormat, twoDecimalsFormat, percentageFormat } = useStatFormats();
  const previousStats = previousMapsStats?.find(({ mapName }) => mapName === mapStats.mapName);
  const previousMatchCount = previousStats?.matchCount ?? 0;
  const canCompare = Math.min(mapStats.matchCount, previousMatchCount) >= MIN_MATCH_COUNT_TO_COMPARE;

  const compare = (getValue: (stats: MapStats) => number | null, format: StatFormat) => {
    if (previousStats === undefined || !canCompare) {
      return undefined;
    }

    const value = getValue(mapStats);
    const reference = getValue(previousStats);
    if (value === null || reference === null) {
      return undefined;
    }

    return buildStatDelta({ value, reference, ...format });
  };

  return (
    <div className="flex gap-x-12 py-12 first:pt-0">
      <div className="flex flex-col self-center">
        <img className="max-w-[200px] rounded-4" src={getMapThumbnailSrc(mapStats.mapName)} alt={mapStats.mapName} />
        <p className="selectable text-center">{mapStats.mapName}</p>
        {previousMapsStats !== undefined && <PreviousMatches matchCount={previousMatchCount} canCompare={canCompare} />}
      </div>
      <Panel header={<Trans context="Panel title">Matches</Trans>} minWidth={200}>
        <PanelStatRow title={<Trans>Total</Trans>} value={mapStats.matchCount} />
        <PanelStatRow title={<Trans>Win</Trans>} value={mapStats.winCount} />
        <PanelStatRow title={<Trans>Lost</Trans>} value={mapStats.lostCount} />
        <PanelStatRow title={<Trans>Tie</Trans>} value={mapStats.tiedCount} />
        <WinRate value={getMatchWinRate(mapStats)} delta={compare(getMatchWinRate, percentageFormat)} />
      </Panel>
      <Panel header={<Trans context="Panel title">Rounds</Trans>} minWidth={200}>
        <PanelStatRow title={<Trans>Total</Trans>} value={mapStats.roundCount} />
        <PanelStatRow title={<Trans>Win</Trans>} value={mapStats.roundWinCount} />
        <PanelStatRow title={<Trans>Lost</Trans>} value={mapStats.roundLostCount} />
        <WinRate value={getRoundWinRate(mapStats)} delta={compare(getRoundWinRate, percentageFormat)} />
      </Panel>
      <Panel header={<Trans context="Panel title">Sides</Trans>} minWidth={previousMapsStats === undefined ? 200 : 240}>
        <div className="flex flex-col gap-y-4">
          <div className="flex items-center gap-x-4">
            <CounterTerroristIcon width={32} />
            <WinRate value={getCtWinRate(mapStats)} delta={compare(getCtWinRate, percentageFormat)} color="ct" />
          </div>
          <div className="flex items-center gap-x-4">
            <TerroristIcon width={32} />
            <WinRate value={getTWinRate(mapStats)} delta={compare(getTWinRate, percentageFormat)} color="terro" />
          </div>
        </div>
      </Panel>
      <Panel header={<Trans context="Panel title">Impact</Trans>}>
        <PanelStatRow
          title={<Trans>K/D</Trans>}
          value={twoDecimalsFormat.format(twoDecimalsFormat.round(mapStats.killDeathRatio))}
          delta={compare((stats) => stats.killDeathRatio, twoDecimalsFormat)}
        />
        <PanelStatRow
          title={<Trans>ADR</Trans>}
          value={roundNumber(mapStats.averageDamagesPerRound, 1)}
          delta={compare((stats) => stats.averageDamagesPerRound, oneDecimalFormat)}
        />
        <PanelStatRow
          title={<Trans>KAST</Trans>}
          value={roundNumber(mapStats.kast, 1)}
          delta={compare((stats) => stats.kast, oneDecimalFormat)}
        />
        <PanelStatRow
          title={<Trans>HS%</Trans>}
          value={roundNumber(mapStats.headshotPercentage, 1)}
          delta={compare((stats) => stats.headshotPercentage, oneDecimalFormat)}
        />
      </Panel>
    </div>
  );
}

type Props = {
  mapsStats: MapStats[];
  previousMapsStats?: MapStats[];
  caption?: ReactNode;
};

export function MapsStats({ mapsStats, previousMapsStats, caption }: Props) {
  if (mapsStats.length === 0) {
    return <Message message={<Trans>No maps stats found.</Trans>} />;
  }

  return (
    <Content>
      {caption && <div className="mb-16">{caption}</div>}
      <div className="flex flex-col divide-y divide-gray-300">
        {mapsStats.map((mapStats) => {
          return <MapEntry key={mapStats.mapName} mapStats={mapStats} previousMapsStats={previousMapsStats} />;
        })}
      </div>
    </Content>
  );
}
