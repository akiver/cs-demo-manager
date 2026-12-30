import React, { useEffect, useRef, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import { Button } from 'csdm/ui/components/buttons/button';
import { ChevronDownIcon } from 'csdm/ui/icons/chevron-down-icon';
import { FilterIcon } from 'csdm/ui/icons/filter-icon';
import { useOutsideClick } from 'csdm/ui/hooks/use-outside-click';

type Props = {
  children: ReactNode;
  isDisabled?: boolean;
  activeFilterCount?: number;
  label?: ReactNode;
  Icon?: ComponentType<{ className: string }>;
};

export function DropdownFilter({ children, isDisabled, activeFilterCount = 0, label, Icon = FilterIcon }: Props) {
  const [isOpened, setIsOpened] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const content = useOutsideClick<HTMLDivElement>((event) => {
    if (!isOpened) {
      return;
    }
    event.stopPropagation();
    setIsOpened(false);
  });

  useEffect(() => {
    if (!isOpened) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpened(false);
        button.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpened]);

  const onClick = () => {
    setIsOpened((isOpened) => !isOpened);
  };

  return (
    <div className="relative">
      <Button ref={button} onClick={onClick} isDisabled={isDisabled} aria-expanded={isOpened}>
        <div className="flex items-center gap-x-8">
          <Icon className="size-12" />
          {label ?? <Trans context="Button">Filters</Trans>}
          {activeFilterCount > 0 && (
            <span className="flex h-16 min-w-16 items-center justify-center rounded-full bg-orange-700 px-4 text-caption font-semibold text-gray-50">
              {activeFilterCount}
            </span>
          )}
          <ChevronDownIcon className="size-16" />
        </div>
      </Button>
      <div ref={content}>
        {isOpened && (
          <div className="absolute right-0 z-2 mt-8">
            <div className="flex max-h-[calc(100vh-var(--title-bar-height)-58px)] w-full flex-col overflow-auto rounded-8 bg-gray-75 shadow-[0_0_4px_0_var(--color-gray-500)]">
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
