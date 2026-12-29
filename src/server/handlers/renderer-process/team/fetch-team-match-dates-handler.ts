import { fetchTeamMatchDates } from 'csdm/node/database/team/fetch-team-match-dates';
import type { TeamFilters } from 'csdm/node/database/team/team-filters';
import { handleError } from '../../handle-error';

export async function fetchTeamMatchDatesHandler(payload: TeamFilters) {
  try {
    const dates = await fetchTeamMatchDates(payload);

    return dates;
  } catch (error) {
    handleError(error, `Error while fetching match dates of team with name ${payload.name}`);
  }
}
