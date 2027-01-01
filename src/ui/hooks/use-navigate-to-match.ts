import { useNavigate, type NavigateOptions } from '@tanstack/react-router';
import { buildMatchLink } from 'csdm/ui/links';

type Options = Pick<NavigateOptions, 'state'>;

export function useNavigateToMatch() {
  const navigate = useNavigate();

  return async (checksum: string, options?: Options) => {
    await navigate({ ...buildMatchLink(checksum), ...options });
  };
}
