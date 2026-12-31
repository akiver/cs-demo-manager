import React from 'react';
import type { Tag } from 'csdm/common/types/tag';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';

type Props = {
  tag: Tag;
  isSelected: boolean;
  onClick: () => void;
};

export function TagValue({ tag, isSelected, onClick }: Props) {
  return (
    <FilterValue isSelected={isSelected} onClick={onClick} title={tag.name}>
      <div className="flex items-center gap-x-8">
        <div
          className="size-12 shrink-0 rounded-full border border-gray-300 transition-colors duration-85"
          style={{
            backgroundColor: tag.color,
          }}
        />
        <span className="truncate">{tag.name}</span>
      </div>
    </FilterValue>
  );
}
