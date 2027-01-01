import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useLocation, useParams } from '@tanstack/react-router';
import { buildDemoLink } from 'csdm/ui/links';
import { NextLink } from '../components/links';
import { modifierKey } from '../keyboard/keyboard-shortcut';

export function NextDemoLink() {
  const location = useLocation();
  const { path: currentDemoPath } = useParams({ from: '/demos/$path' });
  const siblingDemoPaths = location.state.siblingDemoPaths ?? [];
  const currentDemoIndex = siblingDemoPaths.indexOf(currentDemoPath);
  const nextDemoPath = siblingDemoPaths[currentDemoIndex + 1];
  const link = nextDemoPath === undefined ? undefined : buildDemoLink(nextDemoPath);

  return <NextLink link={link} tooltip={<Trans>Next demo ({modifierKey}+→)</Trans>} />;
}
