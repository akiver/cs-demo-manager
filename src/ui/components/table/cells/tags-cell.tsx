import React from 'react';
import { useTags } from 'csdm/ui/tags/use-tags';
import type { CellProps } from '../table-types';
import type { ColumnID } from 'csdm/common/types/column-id';
import { TagCircle } from 'csdm/ui/components/tags/tag-indicator';
import { Tag } from 'csdm/ui/components/tags/tag';
import { Tooltip } from 'csdm/ui/components/tooltip';

type Props = CellProps<{ tagIds: ColumnID[] }>;

export function TagsCell({ data }: Props) {
  const maxVisibleTagCount = 4;
  const yOffset = 5;
  const allTags = useTags();
  const tags = allTags.filter((tag) => {
    return data.tagIds.includes(tag.id);
  });
  const visibleTags = tags.slice(0, maxVisibleTagCount);

  return (
    <Tooltip
      content={
        <div className="flex max-h-[300px] flex-col gap-4 overflow-y-auto">
          {tags.map((tag) => {
            return <Tag key={tag.id} id={tag.id} />;
          })}
        </div>
      }
      renderInPortal={true}
      keepOpenOnHover={true}
      isEnabled={tags.length > 0}
    >
      <div className="relative h-32">
        {visibleTags.map((tag, index) => {
          const top = index === 0 ? yOffset : index * yOffset + yOffset;
          return <TagCircle key={tag.id} color={tag.color} top={top} />;
        })}
      </div>
    </Tooltip>
  );
}
