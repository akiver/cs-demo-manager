import React from 'react';
import { useFullscreen } from '../use-fullscreen';
import { MinimizeIcon } from 'csdm/ui/icons/minimize-icon';
import { MaximizeIcon } from 'csdm/ui/icons/maximize-icon';
import { PlaybackBarButton } from './playback-bar-button';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';

export function FullscreenButton() {
  const { isFullscreenEnabled, toggleFullscreen } = useFullscreen();

  useKeyboardShortcut('viewerToggleFullscreen', toggleFullscreen);

  return (
    <PlaybackBarButton onClick={toggleFullscreen}>
      {isFullscreenEnabled ? <MinimizeIcon className="h-20" /> : <MaximizeIcon className="h-20" />}
    </PlaybackBarButton>
  );
}
