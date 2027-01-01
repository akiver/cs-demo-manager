import React, { type ReactNode } from 'react';
import { Link, useNavigate, type LinkProps } from '@tanstack/react-router';
import { LeftArrowIcon } from 'csdm/ui/icons/left-arrow-icon';
import { RightArrowIcon } from '../icons/right-arrow-icon';
import { Tooltip } from './tooltip';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';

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

type SiblingShortcutName = 'openPreviousSibling' | 'openNextSibling';

function useSiblingShortcut(name: SiblingShortcutName, link: LinkProps | undefined) {
  const navigate = useNavigate();

  useKeyboardShortcut(
    name,
    async (event) => {
      if (link !== undefined && !event.repeat) {
        await navigate({ ...link, state: true });
      }
    },
    { ignoreEditableTargets: true },
  );
}

type Props = {
  tooltip: string | ReactNode;
  link: LinkProps | undefined;
};

export function PreviousLink({ tooltip, link }: Props) {
  useSiblingShortcut('openPreviousSibling', link);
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
  useSiblingShortcut('openNextSibling', link);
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
