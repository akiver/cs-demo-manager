import { useParams } from '@tanstack/react-router';

export function useCurrentTeamName() {
  const { name } = useParams({ from: '/teams/$name' });

  return name;
}
