import { MainServerMessageName } from 'csdm/server/messages/main-server-message-name';
import { server } from 'csdm/server/server';

export async function moveFileToTrash(filePath: string) {
  await server.sendToMainAndWaitForReply({
    name: MainServerMessageName.MoveFileToTrash,
    payload: filePath,
  });
}
