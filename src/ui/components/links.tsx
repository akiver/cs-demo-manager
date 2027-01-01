import React, { useEffect, type ReactNode } from 'react';
import { Link, useNavigate, type LinkProps } from '@tanstack/react-router';
import { LeftArrowIcon } from 'csdm/ui/icons/left-arrow-icon';
import { RightArrowIcon } from '../icons/right-arrow-icon';
import { Tooltip } from './tooltip';
import { isEditableTarget } from 'csdm/ui/keyboard/keyboard';

// ⌘ on macOS, CTRL on Windows/Linux
function isNavigationEvent(event: KeyboardEvent) {
  if (event.shiftKey || event.altKey || event.repeat) {
    return false;
  }

  if (isEditableTarget(event.target)) {
    return false;
  }

  if (window.csdm.isMac) {
    return event.metaKey && !event.ctrlKey;
  }

  return event.ctrlKey && !event.metaKey;
}

type NavigationLinkProps = {
  children: React.ReactNode;
  ref?: React.Ref<HTMLAnchorElement>;
  link: LinkProps | undefined;
};

function NavigationLink({ children, ref, link }: NavigationLinkProps) {
  if (link === undefined) {
    return (
      <a
        ref={ref}
        className="pointer-events-none flex h-full cursor-default items-center text-gray-600"
        role="link"
        aria-disabled={true}
      >
        {children}
      </a>
    );
  }

  return (
    <Link ref={ref} className="flex h-full cursor-pointer items-center text-gray-900" {...link} state={true}>
      {children}
    </Link>
  );
}

type Direction = 'left' | 'right';
function useKeyboardNavigation(link: LinkProps | undefined, direction: Direction) {
  const navigate = useNavigate();

  useEffect(() => {
    if (link === undefined) {
      return;
    }

    const directionKey = direction === 'left' ? 'ArrowLeft' : 'ArrowRight';

    const onKeyDown = async (event: KeyboardEvent) => {
      if (isNavigationEvent(event) && event.key === directionKey) {
        await navigate({ ...link, state: true });
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navigate, link, direction]);
}

type Props = {
  tooltip: string | ReactNode;
  link: LinkProps | undefined;
};

export function PreviousLink({ tooltip, link }: Props) {
  useKeyboardNavigation(link, 'left');
  const navigationLink = (
    <NavigationLink link={link}>
      <LeftArrowIcon height={20} />
    </NavigationLink>
  );

  if (link === undefined) {
    return navigationLink;
  }

  return <Tooltip content={tooltip}>{navigationLink}</Tooltip>;
}

export function NextLink({ tooltip, link }: Props) {
  useKeyboardNavigation(link, 'right');
  const navigationLink = (
    <NavigationLink link={link}>
      <RightArrowIcon height={20} />
    </NavigationLink>
  );

  if (link === undefined) {
    return navigationLink;
  }

  return <Tooltip content={tooltip}>{navigationLink}</Tooltip>;
}
