import { useNavigate } from '@tanstack/react-router';
import { buildMatchPlayerLink } from 'csdm/ui/links';

export function useNavigateToMatchPlayer() {
  const navigate = useNavigate();

  return (checksum: string, steamId: string) => {
    return navigate(buildMatchPlayerLink(checksum, steamId));
  };
}
