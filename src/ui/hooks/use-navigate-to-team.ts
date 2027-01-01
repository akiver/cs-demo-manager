import { useNavigate } from '@tanstack/react-router';
import { buildTeamLink } from 'csdm/ui/links';

export function useNavigateToTeam() {
  const navigate = useNavigate();

  return async (name: string) => {
    await navigate(buildTeamLink(name));
  };
}
