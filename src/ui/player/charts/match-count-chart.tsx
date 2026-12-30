import React from 'react';
import { useLingui } from '@lingui/react/macro';
import type { PlayerChartsData } from 'csdm/common/types/charts/player-charts-data';
import type { Axis } from './x-axis';
import { getAxisTimestamp } from './get-axis-timestamp';
import { usePlayerChartOptions } from './use-player-chart-options';
import { useChart } from 'csdm/ui/hooks/use-chart';
import { useUiSettings } from 'csdm/ui/settings/ui/use-ui-settings';
import { usePlayer } from '../use-player';

type Props = {
  axis: Axis;
};

type ValuePerTimestamp = {
  [timestamp: string]: number;
};

type BuilderOptions = {
  chartsData: PlayerChartsData[];
  axis: Axis;
  timezone: string | undefined;
};

function buildChartData({ chartsData, axis, timezone }: BuilderOptions) {
  const valuePerTimestamp: ValuePerTimestamp = {};
  for (const chartData of chartsData) {
    const timestamp = getAxisTimestamp(chartData.matchDate, axis, timezone);
    if (valuePerTimestamp[timestamp] === undefined) {
      valuePerTimestamp[timestamp] = 1;
    } else {
      valuePerTimestamp[timestamp]++;
    }
  }

  const data: [string, number][] = Object.entries(valuePerTimestamp);

  return data;
}

export function MatchCountChart({ axis }: Props) {
  const { chartsData } = usePlayer();
  const { dateTimezone } = useUiSettings();
  const { t } = useLingui();
  const data = buildChartData({ chartsData, axis, timezone: dateTimezone });

  const firstValue = data.length > 0 ? data[0][1] : 0;
  let maxValue = firstValue;
  let minValue = firstValue;
  for (const tuple of data) {
    if (tuple[1] > maxValue) {
      maxValue = tuple[1];
    }
    if (tuple[1] < minValue) {
      minValue = tuple[1];
    }
  }

  const chartOptions = usePlayerChartOptions({
    axis,
    data,
    minValue: Math.max(0, minValue - 0.5),
    maxValue: maxValue + 0.5,
    title: t({
      context: 'Chart title',
      message: 'Number of matches played over time',
    }),
    name: t({
      context: 'Chart axis label match count',
      message: 'Match',
    }),
    yLineParallelToXAxisValue: (maxValue + minValue) / 2,
  });

  const { ref } = useChart({
    option: chartOptions,
  });

  return <div className="h-[352px] w-full" ref={ref} />;
}
