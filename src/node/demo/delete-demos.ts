import fs from 'fs-extra';
import { DemoNotFound } from 'csdm/node/counter-strike/launcher/errors/demo-not-found';
import type { Demo } from 'csdm/common/types/demo';
import { getSettings } from 'csdm/node/settings/get-settings';
import { getDemoInfoFilePath } from './get-demo-info-file-path';

type DeleteFile = (filePath: string) => Promise<void>;

type Options = {
  moveFileToTrash: DeleteFile;
};

async function deleteDemo(demoPath: string, deleteFile: DeleteFile) {
  if (!(await fs.pathExists(demoPath))) {
    throw new DemoNotFound();
  }

  await deleteFile(demoPath);
  for (const filePath of [getDemoInfoFilePath(demoPath), `${demoPath}.vdm`]) {
    if (await fs.pathExists(filePath)) {
      await deleteFile(filePath);
    }
  }
}

export async function deleteDemos(demos: Demo[], { moveFileToTrash }: Options) {
  const { moveDeletedDemosToTrash } = await getSettings();
  const deleteFile = moveDeletedDemosToTrash ? moveFileToTrash : fs.remove;
  const deletedDemos: Demo[] = [];
  const notDeletedDemos: Demo[] = [];

  for (const demo of demos) {
    try {
      await deleteDemo(demo.filePath, deleteFile);
      deletedDemos.push(demo);
    } catch (error) {
      logger.error(`Error while deleting demo ${demo.filePath}`);
      logger.error(error);
      notDeletedDemos.push(demo);
    }
  }

  return { deletedDemos, notDeletedDemos };
}
