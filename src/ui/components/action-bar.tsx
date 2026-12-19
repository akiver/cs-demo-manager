import type { ReactNode } from 'react';
import React from 'react';
import clsx from 'clsx';

type Props = {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
};

export function ActionBar({ left, center, right }: Props) {
  const hasCenter = center !== undefined;

  return (
    <div className="flex flex-wrap items-center gap-x-8 border-b border-b-gray-300 p-8">
      <div className="flex flex-1 flex-wrap items-center gap-8">{left}</div>
      {center && <div className="flex w-max items-center">{center}</div>}
      <div className={clsx('flex flex-wrap items-center gap-8', hasCenter && 'flex-1 justify-end')}>{right}</div>
    </div>
  );
}
