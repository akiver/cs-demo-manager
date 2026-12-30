import { roundNumber } from 'csdm/common/math/round-number';
import type { PlayerChartDataField, PlayerChartsData } from 'csdm/common/types/charts/player-charts-data';
import { getAxisTimestamp } from './get-axis-timestamp';
import type { Axis } from './x-axis';

type ValuePerTimestamp = {
  [timestamp: string]: number;
};

function computeValuesAverage(percentageA: number, percentageB: number) {
  return roundNumber((percentageA + percentageB) / 2, 1);
}

type BuilderOptions = {
  field: PlayerChartDataField;
  chartsData: PlayerChartsData[];
  axis: Axis;
  timezone: string | undefined;
};

/**
 * Compute a given player's stat average over time and return data for a chart instance.
 * It's a cumulative average, for example computing the HS% of a player per day whom had the following %:
 * The 1st of January: 70%
 * The 2nd of January: 10%
 * The 3rd of January: 50%
 *
 * Will display on the chart:
 * The 1st of January: 70%
 * The 2nd of January: 40% (70 + 10) / 2
 * The 3rd of January: 45% (40 + 50) / 2
 *
 * Values are rounded to 1 decimal.
 * */
export function buildAveragePlayerChartData({ field, chartsData, axis, timezone }: BuilderOptions) {
  const valuePerTimestamp: ValuePerTimestamp = {};
  for (let i = 0; i < chartsData.length; i++) {
    const chartData = chartsData[i];
    const timestamp = getAxisTimestamp(chartData.matchDate, axis, timezone);
    const value = chartData[field];
    if (Object.keys(valuePerTimestamp).length === 0 || axis === 'match') {
      valuePerTimestamp[timestamp] = roundNumber(value, 1);
      continue;
    }

    const previousChartData: PlayerChartsData = chartsData[i - 1];
    const previousMatchTimestamp = getAxisTimestamp(previousChartData.matchDate, axis, timezone);

    valuePerTimestamp[timestamp] =
      previousMatchTimestamp === timestamp
        ? computeValuesAverage(valuePerTimestamp[timestamp], value)
        : computeValuesAverage(valuePerTimestamp[previousMatchTimestamp], value);
  }

  const data: [string, number][] = Object.entries(valuePerTimestamp);

  return data;
}
