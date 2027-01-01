import React, { useEffect } from 'react';
import { useRouter } from '@tanstack/react-router';
import { HistoryBackButton } from './history-back-button';
import { HistoryForwardButton } from './history-forward-button';

function isNavigationEvent(event: KeyboardEvent) {
  if (event.shiftKey || event.ctrlKey) {
    return false;
  }

  if (event.target instanceof HTMLInputElement && event.target.value !== '') {
    return false;
  }

  if (window.csdm.isMac) {
    return event.metaKey && !event.altKey;
  }

  return event.altKey && !event.metaKey;
}

function isBackwardKey(key: string) {
  return window.csdm.isMac ? key === '[' : key === 'ArrowLeft';
}

function isBackwardEvent(event: KeyboardEvent) {
  return isBackwardKey(event.key) && isNavigationEvent(event);
}

function isForwardKey(key: string) {
  return window.csdm.isMac ? key === ']' : key === 'ArrowRight';
}

function isForwardEvent(event: KeyboardEvent) {
  return isForwardKey(event.key) && isNavigationEvent(event);
}

function useNavigateWithKeyboard() {
  const { history } = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isBackwardEvent(event)) {
        history.back();
      } else if (isForwardEvent(event)) {
        history.forward();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [history]);
}

export function HistoryNavigation() {
  useNavigateWithKeyboard();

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
