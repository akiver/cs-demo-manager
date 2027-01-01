import React from 'react';
import { useViewerContext } from '../use-viewer-context';
import { PlaybackBarButton } from './playback-bar-button';
import { StepBackwardIcon } from 'csdm/ui/icons/step-backward-icon';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';

export function PreviousRoundButton() {
  const { round, changeRound } = useViewerContext();
  const onClick = () => {
    changeRound(round.number - 1);
  };
  const isDisabled = round.number <= 1;

  useKeyboardShortcut('viewerPreviousRound', () => {
    if (!isDisabled) {
      onClick();
    }
  });

  return (
    <PlaybackBarButton onClick={onClick} isDisabled={isDisabled}>
      <StepBackwardIcon className="h-20" />
    </PlaybackBarButton>
  );
}
