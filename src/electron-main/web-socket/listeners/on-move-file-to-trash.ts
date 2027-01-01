import path from 'node:path';
import { shell } from 'electron';

export async function onMoveFileToTrash(filePath: string): Promise<void> {
  await shell.trashItem(path.normalize(filePath));
}
