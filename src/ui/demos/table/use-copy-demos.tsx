import React from 'react';
import type { Demo } from 'csdm/common/types/demo';
import { useDialog } from 'csdm/ui/components/dialogs/use-dialog';
import { DemoNotFoundDialog } from 'csdm/ui/components/dialogs/demo-not-found-dialog';

export function useCopyDemos() {
  const { showDialog } = useDialog();

  return async (demos: Demo[]) => {
    if (demos.length === 0) {
      return;
    }

    const filePaths = demos.map((demo) => demo.filePath);
    const filesExist = await Promise.all(filePaths.map((filePath) => window.csdm.pathExists(filePath)));
    const missingFilePath = filePaths.find((filePath, index) => !filesExist[index]);
    if (missingFilePath !== undefined) {
      showDialog(<DemoNotFoundDialog demoPath={missingFilePath} />);
      return;
    }

    await window.csdm.copyFilesToClipboard(filePaths);
  };
}
