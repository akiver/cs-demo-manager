import { useNavigate } from '@tanstack/react-router';
import { buildPlayerLink } from 'csdm/ui/links';

export function useNavigateToPlayer() {
  const navigate = useNavigate();

  return async (steamId: string) => {
    await navigate(buildPlayerLink(steamId));
  };
}
