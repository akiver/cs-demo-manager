import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { Trans } from '@lingui/react/macro';
import { TermTooltip } from 'csdm/ui/components/term-tooltip';
import { HelpTooltip } from 'csdm/ui/components/help-tooltip';
import type { SprayPoint } from 'csdm/common/spray-control/analyze-sprays';
import type { WeaponAverageSpray } from 'csdm/common/spray-control/average-sprays';
import { roundNumberPercentage } from 'csdm/common/math/round-number-percentage';
import { WEAPONS_ICONS } from 'csdm/ui/components/weapons-icons';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';

type ViewBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const VIEW_ASPECT_RATIO = 3 / 4;
// Without a minimum height in degrees, a short spray would be stretched to fill the chart and look bigger than it is.
const MIN_VIEW_HEIGHT = 4;
const VIEW_MARGIN = 0.15;
const PULL_DOWN_GOOD_TOLERANCE = 0.15;
const PULL_DOWN_OFF_TOLERANCE = 0.3;
// The chart follows the player's line only within this share of the height of the weapon's line, because a player who
// flicks to a target would make the weapon's line too small to be read.
const PLAYER_MAX_OVERFLOW = 0.5;

function getRange(weaponValues: number[], playerValues: number[], overflow: number) {
  const weaponMin = Math.min(...weaponValues);
  const weaponMax = Math.max(...weaponValues);

  return {
    min: Math.max(weaponMin - overflow, Math.min(weaponMin, ...playerValues)),
    max: Math.min(weaponMax + overflow, Math.max(weaponMax, ...playerValues)),
  };
}

function getViewBox({ weapon, player }: WeaponAverageSpray): ViewBox {
  const weaponYs = weapon.map((point) => -point.y);
  const overflow = (Math.max(...weaponYs) - Math.min(...weaponYs)) * PLAYER_MAX_OVERFLOW;
  const { min: minX, max: maxX } = getRange(
    weapon.map((point) => point.x),
    player.map((point) => point.x),
    overflow,
  );
  const { min: minY, max: maxY } = getRange(
    weaponYs,
    player.map((point) => -point.y),
    overflow,
  );
  const height = Math.max(MIN_VIEW_HEIGHT, maxY - minY, (maxX - minX) / VIEW_ASPECT_RATIO) * (1 + 2 * VIEW_MARGIN);
  const width = height * VIEW_ASPECT_RATIO;

  return {
    x: (minX + maxX) / 2 - width / 2,
    y: (minY + maxY) / 2 - height / 2,
    width,
    height,
  };
}

function Grid({ viewBox }: { viewBox: ViewBox }) {
  const lines: ReactNode[] = [];
  for (let x = Math.ceil(viewBox.x); x <= viewBox.x + viewBox.width; x++) {
    lines.push(
      <line
        key={`x${x}`}
        x1={x}
        x2={x}
        y1={viewBox.y}
        y2={viewBox.y + viewBox.height}
        className="stroke-gray-200"
        vectorEffect="non-scaling-stroke"
      />,
    );
  }
  for (let y = Math.ceil(viewBox.y); y <= viewBox.y + viewBox.height; y++) {
    lines.push(
      <line
        key={`y${y}`}
        x1={viewBox.x}
        x2={viewBox.x + viewBox.width}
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
  isDashed?: boolean;
};

function Path({ points, radius, line, isDashed = false }: PathProps) {
  return (
    <g>
      <polyline
        points={points.map((point) => `${point.x},${-point.y}`).join(' ')}
        className={clsx('fill-none', line === 'player' ? 'stroke-blue-400' : 'stroke-gray-600')}
        strokeWidth={2}
        strokeDasharray={isDashed ? '4 4' : undefined}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {points.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={-point.y}
          r={radius}
          className={line === 'player' ? 'fill-blue-400' : 'fill-gray-600'}
        />
      ))}
    </g>
  );
}

function LegendItem({ line, children }: { line: Line; children: ReactNode }) {
  return (
    <div className="flex items-center gap-x-4">
      <div className={clsx('h-4 w-20 rounded-4', line === 'player' ? 'bg-blue-400' : 'bg-gray-600')} />
      <span>{children}</span>
    </div>
  );
}

type PullDownProps = {
  ratio: number;
  isNeutral: boolean;
};

function PullDown({ ratio, isNeutral }: PullDownProps) {
  const deviation = Math.abs(ratio - 1);
  const isGood = deviation <= PULL_DOWN_GOOD_TOLERANCE;
  const isOff = !isGood && deviation <= PULL_DOWN_OFF_TOLERANCE;
  const isBad = !isGood && !isOff;

  return (
    <span
      className={clsx(!isNeutral && [isGood && 'text-green-700', isOff && 'text-orange-700', isBad && 'text-red-600'])}
    >
      {roundNumberPercentage(ratio)}%
    </span>
  );
}

type StatProps = {
  label: ReactNode;
  tooltip?: ReactNode;
  previousValue?: ReactNode;
  children: ReactNode;
};

function Stat({ label, tooltip, previousValue, children }: StatProps) {
  return (
    <div className="flex items-center justify-between gap-x-8">
      <div className="text-caption">
        {tooltip === undefined ? <p>{label}</p> : <TermTooltip content={tooltip}>{label}</TermTooltip>}
      </div>
      <div className="flex items-baseline gap-x-8">
        {previousValue !== undefined && <p className="selectable text-caption text-gray-700">{previousValue}</p>}
        <p className="min-w-40 selectable text-end">{children}</p>
      </div>
    </div>
  );
}

type Props = {
  average: WeaponAverageSpray;
  isPullDownNeutral?: boolean;
  isCompared?: boolean;
  previousAverage?: WeaponAverageSpray;
};

export function WeaponSprayCard({ average, isPullDownNeutral = false, isCompared = false, previousAverage }: Props) {
  const formatNumber = useFormatNumber();
  const viewBox = getViewBox(average);
  const radius = viewBox.width * 0.01;
  const WeaponIcon = WEAPONS_ICONS[average.weaponName];
  // Both parts of the weapon's line contain the bullet where the dashes start, so that there is no gap between them.
  const playerBulletCount = average.player.length;
  const comparedWeaponPoints = average.weapon.slice(0, playerBulletCount);
  const remainingWeaponPoints = average.weapon.slice(playerBulletCount - 1);

  return (
    <div className="flex flex-col gap-y-8 rounded-4 border border-gray-300 bg-gray-75 p-12">
      <div className="flex items-center gap-x-8">
        <div className="flex flex-1 items-center gap-x-8">
          <h3 className="text-body-strong">{average.weaponName}</h3>
          <WeaponIcon height={20} />
        </div>
        <HelpTooltip
          content={
            <>
              <p>
                <Trans>
                  The player's line is the median mouse movement of their sprays, the ideal line is the movement that
                  cancels the weapon's recoil.
                </Trans>
              </p>
              <p>
                <Trans>
                  The player's line stops when too few sprays are that long, the ideal line is dashed from there.
                </Trans>
              </p>
              <p>
                <Trans>
                  A spray is 3 or more bullets fired without releasing the trigger. Those that are too short to have at
                  least 2 degrees of recoil are ignored, and a weapon with fewer than 3 sprays left is not shown.
                </Trans>
              </p>
              <p>
                <Trans>
                  Each grid square is 1 degree. The player's line leaves the chart when they aimed far away from the
                  ideal line, to follow a target for example.
                </Trans>
              </p>
            </>
          }
        />
      </div>
      <svg
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
        className="w-full rounded-4 bg-gray-50"
      >
        <Grid viewBox={viewBox} />
        {remainingWeaponPoints.length > 1 && (
          <Path points={remainingWeaponPoints} radius={radius} line="weapon" isDashed={true} />
        )}
        <Path points={comparedWeaponPoints} radius={radius} line="weapon" />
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
        {isCompared && (
          <div className="flex justify-end gap-x-8 text-caption text-gray-700">
            {previousAverage === undefined ? (
              <p>
                <Trans>Not enough previous sprays to compare</Trans>
              </p>
            ) : (
              <>
                <p>
                  <Trans context="Column header of the previous period">Previous</Trans>
                </p>
                <div className="min-w-40" />
              </>
            )}
          </div>
        )}
        <Stat label={<Trans>Sprays</Trans>} previousValue={previousAverage && formatNumber(previousAverage.sprayCount)}>
          {formatNumber(average.sprayCount)}
        </Stat>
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
              <p>
                <Trans>Only the vertical movement counts, moving the mouse sideways doesn't change it.</Trans>
              </p>
            </>
          }
          previousValue={previousAverage && `${roundNumberPercentage(previousAverage.pullDownRatio)}%`}
        >
          <PullDown ratio={average.pullDownRatio} isNeutral={isPullDownNeutral} />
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
          previousValue={previousAverage && `${roundNumberPercentage(previousAverage.verticalControl)}%`}
        >
          {roundNumberPercentage(average.verticalControl)}%
        </Stat>
      </div>
    </div>
  );
}
