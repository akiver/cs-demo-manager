import { useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useUiSettings } from '../settings/ui/use-ui-settings';
import { useArgument } from './use-argument';
import { ArgumentName } from 'csdm/common/argument/argument-name';
import { StartPath } from 'csdm/common/argument/start-path';
import { Page } from 'csdm/node/settings/page';
import { useSettingsOverlay } from '../settings/use-settings-overlay';

function getInitialPath(startPath: string | undefined, defaultPage: Page) {
  switch (startPath) {
    case StartPath.Bans:
      return '/ban';
    case StartPath.Demos:
      return '/demos';
    case StartPath.Downloads:
      return '/downloads/pending';
    case StartPath.Matches:
      return '/matches';
    case StartPath.Players:
      return '/players';
    case StartPath.Search:
      return '/search';
    case StartPath.Teams:
      return '/teams';
  }

  switch (defaultPage) {
    case Page.Demos:
      return '/demos';
    case Page.Download:
      return '/downloads';
    case Page.Players:
      return '/players';
    case Page.Teams:
      return '/teams';
    default:
      return '/matches';
  }
}

export function InitialRouteRedirector() {
  const { initialPage: defaultPage } = useUiSettings();
  const { openSettings } = useSettingsOverlay();
  const startPathArgument = useArgument(ArgumentName.StartPath);
  const navigate = useNavigate();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (hasRedirected.current) {
      return;
    }

    if (startPathArgument === StartPath.Settings) {
      openSettings();
    }

    const to = getInitialPath(startPathArgument, defaultPage);

    // Set before navigating because clearing the startup arguments runs this effect again before the navigation ends.
    hasRedirected.current = true;
    void navigate({ to, replace: true });
  }, [defaultPage, navigate, openSettings, startPathArgument]);

  return null;
}
