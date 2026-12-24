import React, { type ComponentProps } from 'react';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { QuestionIcon } from 'csdm/ui/icons/question-icon';

type Props = Omit<ComponentProps<typeof Tooltip>, 'children'>;

export function HelpTooltip(props: Props) {
  return (
    <Tooltip {...props}>
      <div tabIndex={0} className="flex size-20 shrink-0 items-center justify-center rounded-full bg-gray-400">
        <QuestionIcon className="size-12" />
      </div>
    </Tooltip>
  );
}
