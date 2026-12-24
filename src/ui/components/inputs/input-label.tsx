import type { ReactNode } from 'react';
import React from 'react';
import { HelpTooltip } from 'csdm/ui/components/help-tooltip';

type Props = {
  htmlFor?: string | undefined;
  children: ReactNode;
  helpTooltip?: string | ReactNode;
};

export function InputLabel({ children, helpTooltip, ...props }: Props) {
  return (
    <div className="flex items-center gap-x-8">
      <label {...props}>{children}</label>
      {helpTooltip !== undefined && <HelpTooltip content={helpTooltip} />}
    </div>
  );
}
