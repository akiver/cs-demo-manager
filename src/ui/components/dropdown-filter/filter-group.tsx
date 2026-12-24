import React, { useId } from 'react';
import type { ReactNode } from 'react';
import clsx from 'clsx';

type Props = {
  name: ReactNode;
  actions?: ReactNode;
  direction?: 'vertical' | 'horizontal';
  children: ReactNode;
};

export function FilterGroup({ name, actions, direction = 'vertical', children }: Props) {
  const id = useId();

  return (
    <div
      role="group"
      aria-labelledby={id}
      className={clsx('flex gap-8', direction === 'vertical' ? 'flex-col' : 'flex-row')}
    >
      <div className="flex items-baseline justify-between gap-x-16">
        <p id={id}>{name}</p>
        {actions !== undefined && <div className="mt-px">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
