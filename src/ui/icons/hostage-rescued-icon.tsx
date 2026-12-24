import type { SVGAttributes } from 'react';
import React from 'react';

type Props = SVGAttributes<SVGElement>;

export function HostageRescuedIcon(props: Props) {
  return (
    <svg viewBox="0 0 32 32" fill="currentcolor" {...props}>
      <circle cx="16" cy="4.5" r="3.5" />
      <circle cx="4.5" cy="10.5" r="3" />
      <path d="M9 9h16a3 3 0 0 1 3 3v7h-4v-5H9z" />
      <path d="M11 15.5h10V21l2 11h-4.5L16 23l-2.5 9H9l2-11z" />
    </svg>
  );
}
