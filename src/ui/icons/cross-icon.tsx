import type { SVGAttributes } from 'react';
import React from 'react';

type Props = SVGAttributes<SVGElement>;

export function CrossIcon(props: Props) {
  return (
    <svg viewBox="0 0 16 16" fill="currentcolor" {...props}>
      <path d="M3.4 1.6 8 6.2l4.6-4.6 1.8 1.8L9.8 8l4.6 4.6-1.8 1.8L8 9.8l-4.6 4.6-1.8-1.8L6.2 8 1.6 3.4z" />
    </svg>
  );
}
