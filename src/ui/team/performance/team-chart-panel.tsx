import React, { type ReactNode, type RefObject } from 'react';
import { HelpTooltip } from 'csdm/ui/components/help-tooltip';

type TeamChartPanelHeaderProps = {
  title: ReactNode;
  tooltip?: ReactNode;
};

export function TeamChartPanelHeader({ title, tooltip }: TeamChartPanelHeaderProps) {
  return (
    <div className="mb-8 flex items-center gap-x-12">
      <h3 className="text-body-strong">{title}</h3>
      {tooltip && <HelpTooltip content={<p>{tooltip}</p>} />}
    </div>
  );
}

type TeamChartProps = {
  ref: RefObject<HTMLDivElement | null>;
};

export function TeamChart({ ref }: TeamChartProps) {
  return <div className="min-h-[280px] min-w-[400px]" ref={ref} />;
}

type Props = {
  children: ReactNode;
};

export function TeamChartPanel({ children }: Props) {
  return <div className="flex flex-col rounded-4 border border-gray-300 bg-gray-100 p-8">{children}</div>;
}
