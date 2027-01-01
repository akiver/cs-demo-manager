import { useParams } from '@tanstack/react-router';

export function useCurrentPlayerSteamId() {
  const { steamId } = useParams({ from: '/players/$steamId' });

  return steamId;
}
