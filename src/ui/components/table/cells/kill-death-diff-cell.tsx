import React from 'react';
import clsx from 'clsx';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import type { CellProps } from '../table-types';

type Props = CellProps<{ killCount: number; deathCount: number }>;

export function KillDeathDiffCell({ data }: Props) {
  const formatNumber = useFormatNumber();
  const diff = data.killCount - data.deathCount;
  const text = diff > 0 ? `+${formatNumber(diff)}` : formatNumber(diff);

  return (
    <span
      className={clsx('selectable', {
        'text-gray-800': diff === 0,
        'text-green-700': diff > 0,
        'text-red-400': diff < 0,
      })}
    >
      {text}
    </span>
  );
}
