import type { SVGAttributes } from 'react';
import React from 'react';

type Props = SVGAttributes<SVGElement>;

export function ClutchIcon(props: Props) {
  return (
    <svg viewBox="0 0 32 32" {...props}>
      <circle cx="8" cy="11" r="4" />
      <path d="M2 27c0-4.4 2.7-8 6-8s6 3.6 6 8z" />
      <circle cx="21" cy="13.5" r="3" />
      <path d="M16.5 27c0-3.6 2-6.5 4.5-6.5s4.5 2.9 4.5 6.5z" />
      <circle cx="27" cy="13.5" r="3" />
      <path d="M22.5 27c0-3.6 2-6.5 4.5-6.5s4.5 2.9 4.5 6.5z" />
    </svg>
  );
}
