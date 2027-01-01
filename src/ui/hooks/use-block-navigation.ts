import { useBlocker } from '@tanstack/react-router';

export function useBlockNavigation(isNavigationBlocked: boolean) {
  useBlocker({
    shouldBlockFn: () => true,
    disabled: !isNavigationBlocked,
    // Enabled by default, it would prevent closing or reloading the window.
    enableBeforeUnload: false,
  });
}
