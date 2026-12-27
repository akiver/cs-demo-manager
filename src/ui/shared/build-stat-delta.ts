import type { PanelDeltaProps } from 'csdm/ui/components/panel';

export type StatFormat = {
  round: (value: number) => number;
  format: (roundedValue: number) => string;
};

type Options = StatFormat & {
  value: number;
  reference: number;
  isLowerBetter?: boolean;
};

export function buildStatDelta({ value, reference, isLowerBetter = false, round, format }: Options): PanelDeltaProps {
  // Round before subtracting so the delta matches the displayed numbers: 1.3 vs 1.1 must show +0.2, even if the raw values are 1.26 and 1.14.
  const difference = round(round(value) - round(reference));
  if (difference === 0) {
    return {
      text: format(0),
      trend: 'same',
    };
  }

  const isBetter = isLowerBetter ? difference < 0 : difference > 0;

  return {
    text: `${difference > 0 ? '+' : '−'}${format(Math.abs(difference))}`,
    trend: isBetter ? 'better' : 'worse',
  };
}
