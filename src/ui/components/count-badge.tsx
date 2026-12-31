import React from 'react';
import clsx from 'clsx';

export const CountBadgeVariant = {
  Warning: 'warning',
  Danger: 'danger',
} as const;

export type CountBadgeVariant = (typeof CountBadgeVariant)[keyof typeof CountBadgeVariant];

type Props = {
  count: number;
  variant: CountBadgeVariant;
};

export function CountBadge({ count, variant }: Props) {
  return (
    <span
      className={clsx(
        'flex h-16 min-w-16 items-center justify-center rounded-full px-4 pt-px text-caption font-semibold tabular-nums',
        {
          [CountBadgeVariant.Warning]: 'bg-orange-700 text-gray-50',
          [CountBadgeVariant.Danger]: 'bg-vac-ban text-white',
        }[variant],
      )}
    >
      {count}
    </span>
  );
}
