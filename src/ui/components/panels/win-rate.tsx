import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { Trans } from '@lingui/react/macro';
import { PanelValue } from 'csdm/ui/components/panel';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

type Props = {
  title?: ReactNode;
  value: number | null;
  color?: 'gray' | 'green' | 'orange' | 'ct' | 'terro';
};

export function WinRate({ title, value, color = 'gray' }: Props) {
  const formatNumber = useFormatNumber();

  return (
    <div className="w-full">
      <div className="flex justify-between">
        <p>{title ?? <Trans>Win rate</Trans>}</p>
        <PanelValue>{value === null ? EMPTY_VALUE : `${formatNumber(value)}%`}</PanelValue>
      </div>
      <div className="h-4 w-full rounded-full bg-gray-200">
        <div
          className={clsx('h-4 rounded-full', {
            'bg-gray-800': color === 'gray',
            'bg-green-700': color === 'green',
            'bg-orange-700': color === 'orange',
            'bg-ct': color === 'ct',
            'bg-terro': color === 'terro',
          })}
          style={{
            width: `${value ?? 0}%`,
          }}
        />
      </div>
    </div>
  );
}
