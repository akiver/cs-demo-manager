import React from 'react';
import type { ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import { Button } from 'csdm/ui/components/buttons/button';

type Props = {
  children: ReactNode;
  hasActiveFilter: boolean;
  onClearClick: () => void;
};

export function FilterFooter({ children, hasActiveFilter, onClearClick }: Props) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-x-16 border-t border-t-gray-300 p-8">
      <div>{children}</div>
      <Button onClick={onClearClick} isDisabled={!hasActiveFilter}>
        <Trans context="Button">Clear all filters</Trans>
      </Button>
    </div>
  );
}
