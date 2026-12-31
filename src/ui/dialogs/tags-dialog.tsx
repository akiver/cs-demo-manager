import React, { useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from 'csdm/ui/dialogs/dialog';
import { useTags } from 'csdm/ui/tags/use-tags';
import { TagValue } from 'csdm/ui/tags/tag-value';
import { useDialog } from 'csdm/ui/components/dialogs/use-dialog';
import { CloseButton } from 'csdm/ui/components/buttons/close-button';
import { SaveButton } from '../components/buttons/save-button';
import { areArraysValuesTheSame } from 'csdm/common/array/are-arrays-values-the-same';

type Props = {
  defaultTagIds: string[];
  onTagIdsUpdated: (tagIds: string[]) => void;
};

export function TagsDialog({ defaultTagIds, onTagIdsUpdated }: Props) {
  const tags = useTags();
  const { hideDialog } = useDialog();
  const [selectedTags, setSelectedTags] = useState(defaultTagIds);

  const submit = () => {
    const changed = !areArraysValuesTheSame(selectedTags, defaultTagIds);
    if (changed) {
      onTagIdsUpdated(selectedTags);
    }
    hideDialog();
  };

  return (
    <Dialog onEnterPressed={submit}>
      <DialogHeader>
        <DialogTitle>
          <Trans>Tags</Trans>
        </DialogTitle>
      </DialogHeader>
      <DialogContent>
        <div className="flex max-h-[300px] max-w-[524px] flex-wrap gap-8 overflow-auto p-2">
          {tags.map((tag) => {
            const isSelected = selectedTags.some((tagId) => {
              return tagId === tag.id;
            });

            const onClick = () => {
              const newSelectedTagIds = isSelected
                ? selectedTags.filter((id) => id !== tag.id)
                : [...selectedTags, tag.id];
              setSelectedTags(newSelectedTagIds);
            };

            return <TagValue key={tag.id} tag={tag} isSelected={isSelected} onClick={onClick} />;
          })}
        </div>
      </DialogContent>
      <DialogFooter>
        <SaveButton onClick={submit} />
        <CloseButton onClick={hideDialog} />
      </DialogFooter>
    </Dialog>
  );
}
