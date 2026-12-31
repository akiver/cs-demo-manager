import type { ErrorCode } from 'csdm/common/error-code';
import type { TeamFilters } from 'csdm/node/database/team/team-filters';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useWebSocketClient } from '../hooks/use-web-socket-client';
import { useTeamProfileSettings } from '../settings/use-team-profile-settings';
import { useDispatch } from '../store/use-dispatch';
import { fetchTeamError, fetchTeamStart, fetchTeamSuccess } from './team-actions';
import { useCurrentTeamName } from './use-current-team-name';

export function useFetchTeam() {
  const dispatch = useDispatch();
  const client = useWebSocketClient();
  const teamName = useCurrentTeamName();
  const {
    updateSettings,
    demoSources,
    games,
    demoTypes,
    gameModes,
    tagIds,
    maxRounds,
    onlyWithBannedPlayers,
    startDate,
    endDate,
  } = useTeamProfileSettings();

  return async (filters?: Partial<TeamFilters>) => {
    const requestId = window.crypto.randomUUID();
    try {
      const payload: TeamFilters = {
        name: teamName,
        startDate,
        endDate,
        demoSources,
        games,
        demoTypes,
        gameModes,
        tagIds,
        maxRounds,
        onlyWithBannedPlayers,
        ...filters,
      };
      dispatch(fetchTeamStart({ requestId }));
      await updateSettings({
        demoSources: filters?.demoSources ?? demoSources,
        games: filters?.games ?? games,
        gameModes: filters?.gameModes ?? gameModes,
        demoTypes: filters?.demoTypes ?? demoTypes,
        tagIds: filters?.tagIds ?? tagIds,
        maxRounds: filters?.maxRounds ?? maxRounds,
        onlyWithBannedPlayers: filters?.onlyWithBannedPlayers ?? onlyWithBannedPlayers,
        startDate: filters && 'startDate' in filters ? filters.startDate : startDate,
        endDate: filters && 'endDate' in filters ? filters.endDate : endDate,
      });

      const team = await client.send({
        name: RendererClientMessageName.FetchTeam,
        payload,
      });
      dispatch(fetchTeamSuccess({ requestId, team }));
    } catch (error) {
      dispatch(fetchTeamError({ requestId, errorCode: error as ErrorCode }));
    }
  };
}
