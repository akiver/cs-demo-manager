import { createAction } from '@reduxjs/toolkit';
import type { DemoSource, DemoType } from 'csdm/common/types/counter-strike';
import type { LoadDemosProgress } from 'csdm/common/types/load-demos-progress';
import type { FetchDemosTableResponse } from 'csdm/server/handlers/renderer-process/demo/fetch-demos-table-handler';

export const fetchDemosStart = createAction('demos/fetchStart');
export const fetchDemosProgress = createAction<LoadDemosProgress>('demos/fetchProgress');
export const fetchDemosError = createAction('demos/fetchError');
export const fetchDemosSuccess = createAction<FetchDemosTableResponse>('demos/fetchSuccess');
export const deleteDemosSuccess = createAction<string[]>('demos/deleteSuccess');
export const demosSourceUpdated = createAction<{ checksums: string[]; source: DemoSource }>('demos/sourceUpdated');
export const demosTypeUpdated = createAction<{ checksums: string[]; type: DemoType }>('demos/typeUpdated');
export const selectionChanged = createAction<{ demosPath: string[] }>('demos/selectionChanged');
export const fuzzySearchTextChanged = createAction<{ text: string }>('demos/fuzzySearchTextChanged');
export const demoRenamed = createAction<{ checksum: string; name: string }>('demos/renamed');
export const demosDeleted = createAction<{ checksums: string[] }>('demos/deleted');
