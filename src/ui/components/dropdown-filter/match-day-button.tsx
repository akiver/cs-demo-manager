import React from 'react';
import { DayButton, type DayButtonProps } from '@daypicker/react';
import { useLingui } from '@lingui/react/macro';

export function MatchDayButton({ children, ...props }: DayButtonProps) {
  const { t } = useLingui();
  if (!props.modifiers.withMatches) {
    return <DayButton {...props}>{children}</DayButton>;
  }

  const day = props['aria-label'];

  return (
    <DayButton {...props} aria-label={t`${day}, with matches`}>
      <span className="relative">
        {children}
        <span className="absolute top-full left-1/2 size-4 -translate-x-1/2 rounded-full bg-current" />
      </span>
    </DayButton>
  );
}
