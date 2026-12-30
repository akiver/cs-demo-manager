import type { SVGAttributes } from 'react';
import React from 'react';

type Props = SVGAttributes<SVGElement>;

export function FilterIcon(props: Props) {
  return (
    <svg viewBox="0 0 16 16" {...props}>
      <path d="M1.5 2h13a.75.75 0 0 1 .57 1.24L10 9.2V14a.6.6 0 0 1-.94.49l-2.8-1.96A.6.6 0 0 1 6 12.04V9.2L.93 3.24A.75.75 0 0 1 1.5 2z" />
    </svg>
  );
}
