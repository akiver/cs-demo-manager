import type { Demo } from 'csdm/common/types/demo';
import { deleteDemos } from 'csdm/node/demo/delete-demos';
import { moveFileToTrash } from 'csdm/server/move-file-to-trash';

export type DeleteDemosResultPayload = {
  deletedDemos: Demo[];
  notDeletedDemos: Demo[];
};

export async function deleteDemosHandler(demos: Demo[]) {
  const { deletedDemos, notDeletedDemos } = await deleteDemos(demos, { moveFileToTrash });

  const payload: DeleteDemosResultPayload = {
    deletedDemos,
    notDeletedDemos,
  };

  return payload;
}
