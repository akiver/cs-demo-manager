import { createReducer } from '@reduxjs/toolkit';
import type { Demo } from 'csdm/common/types/demo';
import { Status } from 'csdm/common/types/status';
import { LoadDemosStep, type LoadDemosProgress } from 'csdm/common/types/load-demos-progress';
import { folderRemoved, folderAdded, folderUpdated } from 'csdm/ui/settings/folders/folder-actions';
import {
  deleteDemosSuccess,
  demosSourceUpdated,
  fetchDemosError,
  fetchDemosStart,
  fetchDemosSuccess,
  fuzzySearchTextChanged,
  selectionChanged,
  demoRenamed,
  demosTypeUpdated,
  fetchDemosProgress,
  demosDeleted,
} from './demos-actions';
import { commentUpdated } from 'csdm/ui/comment/comment-actions';
import { demoDownloadedInCurrentFolderLoaded } from 'csdm/ui/downloads/downloads-actions';
import { checksumsTagsUpdated, tagDeleted } from 'csdm/ui/tags/tags-actions';
import { insertMatchSuccess } from '../analyses/analyses-actions';
import { matchesTypeUpdated } from '../matches/matches-actions';

export type DemosState = {
  readonly status: Status;
  readonly entities: Demo[];
  readonly selectedDemosPath: string[];
  readonly fuzzySearchText: string;
  readonly progress: LoadDemosProgress;
  readonly isLoadingCancelled: boolean;
};

const initialState: DemosState = {
  status: Status.Idle,
  entities: [],
  selectedDemosPath: [],
  fuzzySearchText: '',
  progress: {
    step: LoadDemosStep.LoadingDemos,
    current: 0,
    total: 0,
  },
  isLoadingCancelled: false,
};

export const demosReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchDemosStart, (state) => {
      state.status = Status.Loading;
      state.entities = [];
      state.progress = initialState.progress;
      state.isLoadingCancelled = false;
    })
    .addCase(fetchDemosSuccess, (state, action) => {
      state.status = Status.Success;
      state.entities = action.payload.demos;
      state.isLoadingCancelled = action.payload.isCancelled;
    })
    .addCase(fetchDemosError, (state) => {
      state.status = Status.Error;
    })
    .addCase(fetchDemosProgress, (state, action) => {
      state.progress = action.payload;
    })
    .addCase(deleteDemosSuccess, (state, action) => {
      state.entities = state.entities.filter((demo) => {
        return !action.payload.includes(demo.filePath);
      });
    })
    .addCase(selectionChanged, (state, action) => {
      state.selectedDemosPath = action.payload.demosPath;
    })
    .addCase(commentUpdated, (state, action) => {
      const demos = state.entities.filter((demo) => demo.checksum === action.payload.checksum);
      for (const demo of demos) {
        demo.comment = action.payload.comment;
      }
    })
    .addCase(checksumsTagsUpdated, (state, action) => {
      const demos = state.entities.filter((demo) => action.payload.checksums.includes(demo.checksum));
      for (const demo of demos) {
        demo.tagIds = action.payload.tagIds;
      }
    })
    .addCase(demosSourceUpdated, (state, action) => {
      const demos = state.entities.filter((demo) => action.payload.checksums.includes(demo.checksum));
      for (const demo of demos) {
        demo.source = action.payload.source;
      }
    })
    .addCase(demosTypeUpdated, (state, action) => {
      const demos = state.entities.filter((demo) => action.payload.checksums.includes(demo.checksum));
      for (const demo of demos) {
        demo.type = action.payload.type;
      }
    })
    .addCase(matchesTypeUpdated, (state, action) => {
      const demos = state.entities.filter((demo) => action.payload.checksums.includes(demo.checksum));
      for (const demo of demos) {
        demo.type = action.payload.type;
      }
    })
    .addCase(demoRenamed, (state, action) => {
      const demo = state.entities.find((demo) => {
        return demo.checksum === action.payload.checksum;
      });
      if (demo) {
        demo.name = action.payload.name;
      }
    })
    .addCase(fuzzySearchTextChanged, (state, action) => {
      state.fuzzySearchText = action.payload.text;
    })
    .addCase(demoDownloadedInCurrentFolderLoaded, (state, action) => {
      // The demo may already be listed if the folder has been loaded while the download was in progress. Its checksum
      // depends on the file size, so the entry computed from the incomplete file must be replaced by the final one.
      const demoIndex = state.entities.findIndex((demo) => demo.filePath === action.payload.filePath);
      if (demoIndex === -1) {
        state.entities.push(action.payload);
      } else {
        state.entities[demoIndex] = action.payload;
      }
    })
    .addCase(insertMatchSuccess, (state, action) => {
      // The match may have been inserted under a checksum that differs from the listed one when the demo file changed
      // after the folder has been loaded, matching by path keeps the entry in sync with the database in that case.
      const demos = state.entities.filter((demo) => {
        return demo.checksum === action.payload.checksum || demo.filePath === action.payload.demoFilePath;
      });
      for (const demo of demos) {
        Object.assign(demo, action.payload);
      }
    })
    .addCase(demosDeleted, () => {
      return initialState;
    })
    .addCase(folderAdded, () => {
      return initialState;
    })
    .addCase(folderUpdated, () => {
      return initialState;
    })
    .addCase(folderRemoved, () => {
      return initialState;
    })
    .addCase(tagDeleted, () => {
      return initialState;
    });
});
