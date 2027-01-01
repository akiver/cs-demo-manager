import React from 'react';
import { useRouter } from '@tanstack/react-router';
import { HistoryBackButton } from './history-back-button';
import { HistoryForwardButton } from './history-forward-button';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';

function isFilledInput(target: EventTarget | null) {
  return target instanceof HTMLInputElement && target.value !== '';
}

export function HistoryNavigation() {
  const { history } = useRouter();

  useKeyboardShortcut('historyBack', (event) => {
    if (!isFilledInput(event.target)) {
      history.back();
    }
  });
  useKeyboardShortcut('historyForward', (event) => {
    if (!isFilledInput(event.target)) {
      history.forward();
    }
  });

  const onDoubleClick = (event: React.MouseEvent) => {
    // Prevent window resizing on double click
    event.stopPropagation();
  };

  return (
    <div className="flex h-full items-center gap-x-4 no-drag" onDoubleClick={onDoubleClick}>
      <HistoryBackButton />
      <HistoryForwardButton />
    </div>
  );
}
