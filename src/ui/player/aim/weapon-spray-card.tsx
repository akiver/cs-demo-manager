import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { Trans } from '@lingui/react/macro';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { QuestionIcon } from 'csdm/ui/icons/question-icon';
import type { SprayPoint } from 'csdm/common/spray-control/analyze-sprays';
import type { WeaponAverageSpray } from 'csdm/common/spray-control/average-sprays';
import { roundNumberPercentage } from 'csdm/common/math/round-number-percentage';
import { WEAPONS_ICONS } from 'csdm/ui/components/weapons-icons';

type ViewBox = {
  x: number;
  y: number;
  size: number;
};

const CHART_SIZE = 280;
// The chart always shows at least 4 degrees, otherwise a short spray would be stretched to fill it and look much
// bigger than it is.
const MIN_VIEW_SIZE = 4;
const VIEW_MARGIN = 0.15;
// How far from a perfect pull down (1) a ratio is still good, or only a bit off.
const PULL_DOWN_GOOD_TOLERANCE = 0.15;
const PULL_DOWN_OFF_TOLERANCE = 0.3;

// Square view around the points, y is flipped since positive is up.
function getViewBox(points: SprayPoint[]): ViewBox {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => -point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const size = Math.max(MIN_VIEW_SIZE, maxX - minX, maxY - minY) * (1 + 2 * VIEW_MARGIN);

  return { x: (minX + maxX) / 2 - size / 2, y: (minY + maxY) / 2 - size / 2, size };
}

function Grid({ viewBox }: { viewBox: ViewBox }) {
  const lines: ReactNode[] = [];
  for (let x = Math.ceil(viewBox.x); x <= viewBox.x + viewBox.size; x++) {
    lines.push(
      <line
        key={`x${x}`}
        x1={x}
        x2={x}
        y1={viewBox.y}
        y2={viewBox.y + viewBox.size}
        className="stroke-gray-200"
        vectorEffect="non-scaling-stroke"
      />,
    );
  }
  for (let y = Math.ceil(viewBox.y); y <= viewBox.y + viewBox.size; y++) {
    lines.push(
      <line
        key={`y${y}`}
        x1={viewBox.x}
        x2={viewBox.x + viewBox.size}
        y1={y}
        y2={y}
        className="stroke-gray-200"
        vectorEffect="non-scaling-stroke"
      />,
    );
  }

  return <g>{lines}</g>;
}

type Line = 'player' | 'weapon';

type PathProps = {
  points: SprayPoint[];
  radius: number;
  line: Line;
};

function Path({ points, radius, line }: PathProps) {
  return (
    <g>
      <polyline
        points={points.map((point) => `${point.x},${-point.y}`).join(' ')}
        className={clsx('fill-none', line === 'player' ? 'stroke-blue-400' : 'stroke-gray-500')}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {points.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={-point.y}
          r={radius}
          className={line === 'player' ? 'fill-blue-400' : 'fill-gray-500'}
        />
      ))}
    </g>
  );
}

function LegendItem({ line, children }: { line: Line; children: ReactNode }) {
  return (
    <div className="flex items-center gap-x-4">
      <div className={clsx('h-4 w-20 rounded-4', line === 'player' ? 'bg-blue-400' : 'bg-gray-500')} />
      <span>{children}</span>
    </div>
  );
}

function PullDown({ ratio }: { ratio: number }) {
  const deviation = Math.abs(ratio - 1);
  const isGood = deviation <= PULL_DOWN_GOOD_TOLERANCE;
  const isOff = !isGood && deviation <= PULL_DOWN_OFF_TOLERANCE;

  return (
    <span className={clsx(isGood && 'text-green-700', isOff && 'text-orange-700', !isGood && !isOff && 'text-red-700')}>
      {roundNumberPercentage(ratio)}%
    </span>
  );
}

type StatProps = {
  label: ReactNode;
  tooltip?: ReactNode;
  children: ReactNode;
};

function Stat({ label, tooltip, children }: StatProps) {
  const stat = (
    <div className="flex items-center justify-between gap-x-8">
      <div className="flex items-center gap-x-4">
        <p className="text-caption">{label}</p>
        {tooltip !== undefined && <QuestionIcon height={10} />}
      </div>
      <p className="selectable">{children}</p>
    </div>
  );

  if (tooltip === undefined) {
    return stat;
  }

  return (
    <Tooltip content={tooltip} placement="bottom">
      {stat}
    </Tooltip>
  );
}

type Props = {
  average: WeaponAverageSpray;
};

export function WeaponSprayCard({ average }: Props) {
  const viewBox = getViewBox([...average.weapon, ...average.player]);
  const radius = viewBox.size * 0.01;
  const WeaponIcon = WEAPONS_ICONS[average.weaponName];

  return (
    <div className="flex flex-col gap-y-8 rounded-4 border border-gray-300 bg-gray-75 p-12">
      <div className="flex items-center gap-x-8">
        <div className="flex flex-1 items-center gap-x-8">
          <h3 className="text-body-strong">{average.weaponName}</h3>
          <WeaponIcon height={20} />
        </div>
        <Tooltip
          content={
            <>
              <p>
                <Trans>
                  The player's line is the median mouse movement of their sprays, the ideal line is the movement that
                  cancels the weapon's recoil.
                </Trans>
              </p>
              <p>
                <Trans>A spray is 3 or more bullets fired without releasing the trigger.</Trans>
              </p>
              <p>
                <Trans>Each grid square is 1 degree.</Trans>
              </p>
            </>
          }
        >
          <QuestionIcon height={12} />
        </Tooltip>
      </div>
      <svg
        width={CHART_SIZE}
        height={CHART_SIZE}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.size} ${viewBox.size}`}
        className="rounded-4 bg-gray-50"
      >
        <Grid viewBox={viewBox} />
        <Path points={average.weapon} radius={radius} line="weapon" />
        <Path points={average.player} radius={radius} line="player" />
      </svg>
      <div className="flex items-center justify-center gap-x-12">
        <LegendItem line="player">
          <Trans context="Spray chart legend">Player</Trans>
        </LegendItem>
        <LegendItem line="weapon">
          <Trans context="Spray chart legend">Ideal</Trans>
        </LegendItem>
      </div>
      <div className="flex flex-col gap-y-4">
        <Stat label={<Trans>Sprays</Trans>}>{average.sprayCount}</Stat>
        <Stat
          label={<Trans>Pull down</Trans>}
          tooltip={
            <>
              <p>
                <Trans>How much the player pulled the mouse down compared with what the weapon needs.</Trans>
              </p>
              <p>
                <Trans>100% is the exact amount, below is not enough and above is too much.</Trans>
              </p>
            </>
          }
        >
          <PullDown ratio={average.pullDownRatio} />
        </Stat>
        <Stat
          label={<Trans>Recoil controlled</Trans>}
          tooltip={
            <>
              <p>
                <Trans>How close the bullets stayed to the height of the first one.</Trans>
              </p>
              <p>
                <Trans>100% means all bullets hit at the same height, 0% means the recoil was not controlled.</Trans>
              </p>
            </>
          }
        >
          {roundNumberPercentage(average.verticalControl)}%
        </Stat>
      </div>
    </div>
  );
}
