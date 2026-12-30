import React from 'react';
import { Select, Trans } from '@lingui/react/macro';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { useShowToast } from 'csdm/ui/components/toasts/use-show-toast';
import { FolderOpenIcon } from 'csdm/ui/icons/folder-open-icon';

type Props = {
  folderPath: string;
  isDisabled: boolean;
};

export function RevealCurrentFolderButton({ folderPath, isDisabled }: Props) {
  const showToast = useShowToast();
  const label = (
    <Select
      value={window.csdm.platform}
      _darwin="Reveal in Finder"
      _win32="Reveal in Explorer"
      other="Reveal in files explorer"
    />
  );

  const onClick = async () => {
    const folderExists = await window.csdm.pathExists(folderPath);
    if (!folderExists) {
      showToast({
        content: <Trans>Folder not found</Trans>,
        id: 'folder-not-found',
        type: 'error',
      });
      return;
    }

    window.csdm.browseToFolder(folderPath);
  };

  return (
    <Tooltip content={label}>
      <button
        type="button"
        className="flex size-30 shrink-0 items-center justify-center rounded-4 hover:bg-gray-200 hover:text-gray-900 aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"
        onClick={isDisabled ? undefined : onClick}
        aria-disabled={isDisabled}
      >
        <FolderOpenIcon height={24} aria-hidden={true} />
        <span className="sr-only">{label}</span>
      </button>
    </Tooltip>
  );
}
