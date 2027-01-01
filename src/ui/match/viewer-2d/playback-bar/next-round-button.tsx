import React from 'react';
import { useViewerContext } from '../use-viewer-context';
import { useCurrentMatch } from 'csdm/ui/match/use-current-match';
import { PlaybackBarButton } from './playback-bar-button';
import { StepForwardIcon } from 'csdm/ui/icons/step-forward-icon';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';

export function NextRoundButton() {
  const match = useCurrentMatch();
  const { round, changeRound } = useViewerContext();
  const onClick = () => {
    changeRound(round.number + 1);
  };
  const isDisabled = round.number > match.rounds.length - 1;

  useKeyboardShortcut('viewerNextRound', () => {
    if (!isDisabled) {
      onClick();
    }
  });

  return (
    <PlaybackBarButton onClick={onClick} isDisabled={isDisabled}>
      <StepForwardIcon className="h-20" />
    </PlaybackBarButton>
  );
}
