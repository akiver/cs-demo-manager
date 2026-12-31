import React, { type ReactNode } from 'react';
import { useTags } from 'csdm/ui/tags/use-tags';
import { TagValue } from 'csdm/ui/tags/tag-value';
import { Trans } from '@lingui/react/macro';
import { FilterCategory } from 'csdm/ui/components/dropdown-filter/filter-category';
import { FilterActions } from 'csdm/ui/components/dropdown-filter/filter-actions';

type Props = {
  selectedTagIds: string[];
  onChange: (tagIds: string[]) => void;
  hasActiveFilter: boolean;
  title?: ReactNode;
};

export function TagsFilter({ selectedTagIds, onChange, hasActiveFilter, title }: Props) {
  const tags = useTags();

  const onClearClick = () => {
    onChange([]);
  };

  return (
    <FilterCategory
      name={title ?? <Trans context="Tags filter label">Tags</Trans>}
      actions={
        <FilterActions
          hasSelection={selectedTagIds.length > 0}
          onClearClick={onClearClick}
          hasActiveFilter={hasActiveFilter}
        />
      }
    >
      {tags.map((tag) => {
        const isSelected = selectedTagIds.includes(tag.id);
        const onClick = () => {
          const newSelectedTagIds = isSelected
            ? selectedTagIds.filter((id) => id !== tag.id)
            : [...selectedTagIds, tag.id];

          onChange(newSelectedTagIds);
        };
        return <TagValue key={tag.id} tag={tag} isSelected={isSelected} onClick={onClick} />;
      })}
    </FilterCategory>
  );
}
