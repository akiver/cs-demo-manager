import type { ReactNode } from 'react';
import React from 'react';
import clsx from 'clsx';
import { TermTooltip } from 'csdm/ui/components/term-tooltip';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

type TitleProps = {
  children: ReactNode;
  tooltip?: ReactNode;
};

export function PanelTitle({ children, tooltip }: TitleProps) {
  return (
    <div className="flex text-body-strong">
      {tooltip === undefined ? <p>{children}</p> : <TermTooltip content={tooltip}>{children}</TermTooltip>}
    </div>
  );
}

export function PanelRow({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-between gap-x-16">{children}</div>;
}

type PanelValueProps = {
  children: ReactNode;
};

export function PanelValue({ children }: PanelValueProps) {
  const formatNumber = useFormatNumber();
  const isDimmed = children === EMPTY_VALUE || children === 0;
  const value = typeof children === 'number' ? formatNumber(children) : children;

  return <p className={clsx('selectable', isDimmed ? 'text-gray-700' : 'text-gray-900')}>{value}</p>;
}

type ComparisonBarProps = {
  value: number;
  reference: number;
  best: number;
  tooltip: ReactNode;
};

export type PanelDeltaProps = {
  text: string;
  trend: 'better' | 'worse' | 'same';
};

export type PanelComparisonProps = {
  label: ReactNode;
  delta?: PanelDeltaProps;
  // "placeholder" keeps the space of the bar so that the labels are aligned with the cards next to it that have one.
  bar?: ComparisonBarProps | 'placeholder';
};

function ComparisonBar({ value, reference, best, tooltip }: ComparisonBarProps) {
  const toPercentage = (value: number) => Math.min(100, Math.max(0, (value / best) * 100));

  return (
    <Tooltip content={tooltip} placement="bottom">
      <div className="relative flex h-12 items-center" aria-hidden={true}>
        <div className="h-4 w-full overflow-hidden rounded-full bg-gray-400">
          <div className="h-full bg-gray-700" style={{ width: `${toPercentage(value)}%` }} />
        </div>
        <div
          className="absolute h-12 w-2 -translate-x-1/2 rounded-full bg-gray-900"
          style={{ left: `${toPercentage(reference)}%` }}
        />
      </div>
    </Tooltip>
  );
}

export function PanelDelta({ text, trend }: PanelDeltaProps) {
  return (
    <p
      className={clsx(
        'selectable text-caption',
        trend === 'better' && 'text-green-700',
        trend === 'worse' && 'text-red-600',
        trend === 'same' && 'text-gray-700',
      )}
    >
      {text}
    </p>
  );
}

function Comparison({ label, bar, delta }: PanelComparisonProps) {
  return (
    <div className="mt-4 flex flex-col gap-y-4">
      {bar === 'placeholder' && <div className="h-12" />}
      {bar !== undefined && bar !== 'placeholder' && <ComparisonBar {...bar} />}
      <div className="flex flex-wrap items-baseline justify-between gap-x-8">
        <p className="selectable text-caption text-gray-700">{label}</p>
        {delta !== undefined && <PanelDelta {...delta} />}
      </div>
    </div>
  );
}

type PanelBigValueProps = {
  children: ReactNode;
  caption?: ReactNode;
  comparison?: PanelComparisonProps;
};

export function PanelBigValue({ children, caption, comparison }: PanelBigValueProps) {
  const formatNumber = useFormatNumber();
  const value = typeof children === 'number' ? formatNumber(children) : children;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8">
        <p className={clsx('selectable text-title', children === EMPTY_VALUE ? 'text-gray-700' : 'text-gray-900')}>
          {value}
        </p>
        {caption !== undefined && <div className="selectable text-caption text-gray-700">{caption}</div>}
      </div>
      {comparison !== undefined && <Comparison {...comparison} />}
    </>
  );
}

type PanelStatRowProps = {
  title: ReactNode;
  value: number | string;
  delta?: PanelDeltaProps;
};

export function PanelStatRow({ title, value, delta }: PanelStatRowProps) {
  return (
    <PanelRow>
      <p>{title}</p>
      <div className="flex items-baseline gap-x-8">
        {delta !== undefined && <PanelDelta {...delta} />}
        <div className="min-w-40 text-end">
          <PanelValue>{value}</PanelValue>
        </div>
      </div>
    </PanelRow>
  );
}

type Props = {
  header: ReactNode | string;
  children?: ReactNode;
  fitHeight?: boolean;
  minWidth?: number;
  overflowX?: boolean;
};

export function Panel({ header, children, fitHeight, minWidth, overflowX = true }: Props) {
  return (
    <div
      className={clsx(
        'flex min-w-[152px] flex-col rounded-4 border border-gray-300 bg-gray-75 p-8',
        fitHeight ? 'h-fit' : 'h-auto',
        overflowX && 'overflow-x-auto',
      )}
      style={{
        minWidth,
      }}
    >
      {typeof header === 'string' ? <PanelTitle>{header}</PanelTitle> : header}
      {children && <div className="mt-12 flex h-full flex-col">{children}</div>}
    </div>
  );
}
