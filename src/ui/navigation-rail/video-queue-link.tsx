import React from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from './navigation-rail-link';
import { PendingVideosBadge } from './pending-videos-badge';
import { VideoIcon } from '../icons/video-icon';

export function VideoQueueLink() {
  return (
    <NavigationRailLink
      icon={
        <div className="relative size-full">
          <PendingVideosBadge />
          <VideoIcon />
        </div>
      }
      tooltip={<Trans context="Tooltip">Videos</Trans>}
      link={{ to: '/videos' }}
    />
  );
}
