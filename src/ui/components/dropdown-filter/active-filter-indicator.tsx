import React from 'react';
import { useLingui } from '@lingui/react/macro';

export function ActiveFilterIndicator() {
  const { t } = useLingui();

  return (
    <div
      className="z-local size-8 shrink-0 rounded-full bg-orange-700"
      role="img"
      aria-label={t({
        context: 'Screen reader text of the dot displayed next to an active filter',
        message: 'Active filter',
      })}
    />
  );
}
