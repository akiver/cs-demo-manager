import type { ReactNode } from 'react';
import React from 'react';
import { Link, type RegisteredRouter, type ValidateLinkOptions } from '@tanstack/react-router';
import { NavigationRailTooltip } from './navigation-rail-tooltip';
import { tw } from '../styles/tw';

type Props<Options = unknown> = {
  icon: ReactNode;
  tooltip: ReactNode;
  link: ValidateLinkOptions<RegisteredRouter, Options>;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
  onContextMenu?: (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
};

export function NavigationRailLink<Options>(props: Props<Options>): ReactNode;
export function NavigationRailLink({ link, tooltip, icon, onClick, onContextMenu }: Props) {
  return (
    <NavigationRailTooltip content={tooltip}>
      <Link
        {...link}
        onClick={onClick}
        onContextMenu={onContextMenu}
        activeOptions={{ includeSearch: false }}
        className="flex w-full flex-col items-center py-12 no-underline outline-hidden transition-all duration-85 hover:text-gray-900"
        activeProps={{ className: tw`text-gray-900` }}
        inactiveProps={{ className: tw`text-gray-500` }}
      >
        <div className="flex w-32 justify-center">{icon}</div>
      </Link>
    </NavigationRailTooltip>
  );
}
