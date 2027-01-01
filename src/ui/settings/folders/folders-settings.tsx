import React from 'react';
import { Trans } from '@lingui/react/macro';
import { FoldersList } from './folders-list';
import { AddFolderButton } from './add-folder-button';
import { DemoArchiveExtractionSettings } from './demo-archive-extraction-settings';
import { MoveDeletedDemosToTrash } from './move-deleted-demos-to-trash';

export function FoldersSettings() {
  return (
    <div className="flex flex-col gap-y-12">
      <DemoArchiveExtractionSettings />
      <MoveDeletedDemosToTrash />
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-subtitle">
            <Trans>Folders</Trans>
          </h2>
          <AddFolderButton />
        </div>
        <FoldersList />
      </div>
    </div>
  );
}
