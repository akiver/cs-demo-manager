import React from 'react';
import { Trans } from '@lingui/react/macro';
import { ActiveFilterIndicator } from './active-filter-indicator';

type ButtonProps = {
  children: React.ReactNode;
  onClick: () => void;
};

function Button({ children, onClick }: ButtonProps) {
  return (
    <button className="cursor-auto text-caption transition-colors hover:text-gray-900" onClick={onClick}>
      {children}
    </button>
  );
}

type Props = {
  hasSelection: boolean;
  hasActiveFilter?: boolean;
  onClearClick: () => void;
  onSelectAllClick?: () => void;
};

export function FilterActions({ hasSelection, hasActiveFilter, onClearClick, onSelectAllClick }: Props) {
  return (
    <div className="flex items-center gap-x-8 pr-4">
      {hasActiveFilter && <ActiveFilterIndicator />}
      {hasSelection && (
        <Button onClick={onClearClick}>
          <Trans context="Button filter">Clear</Trans>
        </Button>
      )}
      {onSelectAllClick && (
        <Button onClick={onSelectAllClick}>
          <Trans context="Button filter">Select all</Trans>
        </Button>
      )}
    </div>
  );
}
