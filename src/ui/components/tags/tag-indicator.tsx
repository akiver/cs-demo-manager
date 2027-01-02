import React from 'react';
import { Tooltip } from '../tooltip';
import type { Tag } from 'csdm/common/types/tag';

type TagCircleProps = {
  ref?: React.Ref<HTMLDivElement>;
  color: string;
  top?: number;
};

export function TagCircle({ ref, color, top }: TagCircleProps) {
  return (
    <div
      ref={ref}
      className="size-8 rounded-full border"
      style={{
        position: top ? 'absolute' : 'relative',
        top: top ? `${top}px` : undefined,
        backgroundColor: color,
      }}
    />
  );
}

type Props = {
  tag: Tag;
};

export function TagIndicator({ tag }: Props) {
  return (
    <Tooltip content={tag.name} key={tag.id} renderInPortal={true}>
      <TagCircle color={tag.color} />
    </Tooltip>
  );
}
