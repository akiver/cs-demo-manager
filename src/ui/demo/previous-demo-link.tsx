import React from 'react';
import { useLocation, useParams } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { buildDemoLink } from 'csdm/ui/links';
import { PreviousLink } from '../components/links';
import { useShortcutLabel } from 'csdm/ui/keyboard/use-shortcut-label';

export function PreviousDemoLink() {
  const shortcut = useShortcutLabel('openPreviousSibling');
  const location = useLocation();
  const { path: currentDemoPath } = useParams({ from: '/demos/$path' });
  const siblingDemoPaths = location.state.siblingDemoPaths ?? [];
  const currentDemoIndex = siblingDemoPaths.indexOf(currentDemoPath);
  const previousDemoPath = siblingDemoPaths[currentDemoIndex - 1];
  const link = previousDemoPath === undefined ? undefined : buildDemoLink(previousDemoPath);

  return <PreviousLink link={link} tooltip={<Trans>Previous demo ({shortcut})</Trans>} />;
}
