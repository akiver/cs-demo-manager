import React, { type ComponentProps, type ReactNode } from 'react';
import { Tooltip } from 'csdm/ui/components/tooltip';

type Props = Omit<ComponentProps<typeof Tooltip>, 'children'> & {
  children: ReactNode;
};

export function TermTooltip({ children, ...props }: Props) {
  return (
    <Tooltip {...props}>
      <p tabIndex={0} className="cursor-help underline decoration-gray-600 decoration-dotted underline-offset-4">
        {children}
      </p>
    </Tooltip>
  );
}
