import React from 'react';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

export function NavigationRailBadge({ children }: Props) {
  return <div className="absolute -top-8 -right-8">{children}</div>;
}
