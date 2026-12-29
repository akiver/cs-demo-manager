import { createAction } from '@reduxjs/toolkit';
import type { TeamProfile } from 'csdm/common/types/team-profile';
import type { ErrorCode } from 'csdm/common/error-code';

export const fetchTeamStart = createAction<{ requestId: string }>('team/fetchStart');
export const fetchTeamSuccess = createAction<{ requestId: string; team: TeamProfile }>('team/fetchSuccess');
export const fetchTeamError = createAction<{ requestId: string; errorCode: ErrorCode }>('team/fetchError');
export const selectedMatchesChanged = createAction<{ selectedChecksums: string[] }>('team/selectedMatchesChanged');
