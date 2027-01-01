import type { ReactNode } from 'react';
import React from 'react';
import { Link, type RegisteredRouter, type ValidateLinkOptions } from '@tanstack/react-router';
import { tw } from 'csdm/ui/styles/tw';

type Props<Options = unknown> = {
  link: ValidateLinkOptions<RegisteredRouter, Options>;
  children: ReactNode;
  exact?: boolean;
};

export function TabLink<Options>(props: Props<Options>): ReactNode;
export function TabLink({ children, link, exact = true }: Props) {
  return (
    <Link
      {...link}
      state={true}
      activeOptions={{ exact, includeSearch: false }}
      className="relative flex h-full min-w-fit items-center px-8 text-body-strong text-gray-900 no-underline hover:opacity-100"
      inactiveProps={{ className: tw`opacity-60` }}
    >
      {children}
    </Link>
  );
}
