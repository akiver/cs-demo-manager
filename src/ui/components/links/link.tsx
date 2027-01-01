import React from 'react';
import type { ReactNode } from 'react';
import { Link as RouterLink, type LinkProps } from '@tanstack/react-router';

type Props = {
  children: ReactNode;
  link: LinkProps;
};

export function Link({ children, link }: Props) {
  return (
    <RouterLink
      className="relative flex h-30 cursor-default items-center rounded-4 border border-gray-400 bg-gray-50 px-12 leading-none whitespace-nowrap text-gray-800 transition-all duration-85 hover:border-gray-900 hover:text-gray-900 focus:border-gray-800 focus-visible:outline-hidden active:bg-gray-200 aria-disabled:border-transparent aria-disabled:bg-gray-300 aria-disabled:text-gray-600"
      {...link}
    >
      {children}
    </RouterLink>
  );
}
