import fs from 'fs-extra';
import { getDemoFromFilePath } from 'csdm/node/demo/get-demo-from-file-path';
import { isDateInPeriod } from 'csdm/common/date/is-date-in-period';
import type { Demo } from 'csdm/common/types/demo';
import { fetchDemosByFilePaths } from 'csdm/node/database/demos/fetch-demos-by-file-paths';
import { insertDemos } from 'csdm/node/database/demos/insert-demos';
import { getDemosFilePathsToLoad } from 'csdm/node/demo/get-demos-file-paths-to-load';
import { fetchChecksumTags } from 'csdm/node/database/tags/fetch-checksum-tags';
import { fetchComments } from 'csdm/node/database/comments/fetch-comments';
import { getErrorCodeFromError } from 'csdm/node/errors/get-error-code-from-error';
import type { DemosTableFilter } from 'csdm/node/database/demos/demos-table-filter';
import { LoadDemosStep, type LoadDemosProgress } from 'csdm/common/types/load-demos-progress';

function applyFilters(filter: DemosTableFilter, demos: Demo[]) {
  const { startDate, endDate } = filter;
  const filteredDemos = demos.filter((demo) => {
    let dateMatch = true;
    let tagsMatch = true;
    let sourceMatch = true;
    let typeMatch = true;
    let gameMatch = true;
    if (startDate !== undefined && endDate !== undefined) {
      dateMatch = isDateInPeriod(demo.date, { startDate, endDate });
    }

    if (filter.tagIds.length > 0) {
      tagsMatch = filter.tagIds.some((tagId) => {
        return demo.tagIds.includes(tagId);
      });
    }

    if (filter.sources.length > 0) {
      sourceMatch = filter.sources.includes(demo.source);
    }

    if (filter.types.length > 0) {
      typeMatch = filter.types.includes(demo.type);
    }

    if (filter.games.length > 0) {
      gameMatch = filter.games.includes(demo.game);
    }

    return dateMatch && tagsMatch && sourceMatch && typeMatch && gameMatch;
  });

  return filteredDemos;
}

type Options = {
  onProgress: (progress: LoadDemosProgress) => void;
  signal: AbortSignal;
};

export async function fetchDemosTable(filter: DemosTableFilter, { onProgress, signal }: Options) {
  try {
    const filePaths = await getDemosFilePathsToLoad({
      signal,
      onScanArchivesProgress: (scannedArchiveNumber, archiveCount) => {
        onProgress({
          step: LoadDemosStep.ScanningArchives,
          current: scannedArchiveNumber,
          total: archiveCount,
        });
      },
      onExtractDemosProgress: (extractingDemoNumber, demoToExtractCount) => {
        onProgress({
          step: LoadDemosStep.ExtractingArchives,
          current: extractingDemoNumber,
          total: demoToExtractCount,
        });
      },
    });
    const demosInDatabase = await fetchDemosByFilePaths(filePaths);
    const tags = await fetchChecksumTags();
    const comments = await fetchComments();

    onProgress({ step: LoadDemosStep.LoadingDemos, current: 0, total: filePaths.length });

    let isCancelled = signal.aborted;
    const demosToInsert: Demo[] = [];
    const demos: Demo[] = [];
    for (let i = 0; i < filePaths.length; i++) {
      if (signal.aborted) {
        isCancelled = true;
        break;
      }

      const filePath = filePaths[i];
      onProgress({ step: LoadDemosStep.LoadingDemos, current: i + 1, total: filePaths.length });

      try {
        const demoInDatabase = demosInDatabase.find((demo) => demo.filePath === filePath);
        if (demoInDatabase !== undefined) {
          const { size } = await fs.stat(filePath);
          demos.push({ ...demoInDatabase, fileSize: size });
          continue;
        }

        const demo = await getDemoFromFilePath(filePath);
        demo.tagIds = tags
          .filter((row) => {
            return row.checksum === demo.checksum;
          })
          .map((row) => String(row.tag_id));

        const demoComment = comments.find((row) => {
          return row.checksum === demo.checksum;
        });
        if (demoComment !== undefined) {
          demo.comment = demoComment.comment;
        }

        demosToInsert.push(demo);
        demos.push(demo);
      } catch (error) {
        logger.error(`Error while loading demo ${filePath}`);
        logger.error(error);
      }
    }

    if (demosToInsert.length > 0) {
      await insertDemos(demosToInsert);
    }

    const filteredDemos = applyFilters(filter, demos);

    return { demos: filteredDemos, isCancelled };
  } catch (error) {
    logger.error('Error while loading demos');
    logger.error(error);
    const errorCode = getErrorCodeFromError(error);
    throw errorCode;
  }
}
