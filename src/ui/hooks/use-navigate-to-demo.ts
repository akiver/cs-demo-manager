import { useNavigate, type NavigateOptions } from '@tanstack/react-router';
import { buildDemoLink } from 'csdm/ui/links';

type Options = Pick<NavigateOptions, 'state'>;

export function useNavigateToDemo() {
  const navigate = useNavigate();

  return async (demoFilePath: string, options?: Options) => {
    await navigate({ ...buildDemoLink(demoFilePath), ...options });
  };
}
