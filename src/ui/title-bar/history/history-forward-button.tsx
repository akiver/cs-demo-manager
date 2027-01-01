import React, { useEffect, useState } from 'react';
import { useLocation, useRouter } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { HistoryButton } from './history-button';
import { RightArrowIcon } from 'csdm/ui/icons/right-arrow-icon';

export function HistoryForwardButton() {
  const location = useLocation();
  const { history } = useRouter();
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    const onLocationChanged = async () => {
      // The router updates the browser history asynchronously, make sure it's up to date before reading it.
      history.flush();
      const canGoForward: boolean = await window.csdm.canGoForward();
      setCanGoForward(canGoForward);
    };

    void onLocationChanged();
  }, [history, location]);

  const onClick = () => {
    history.forward();
  };

  const isDisabled = !canGoForward;

  return (
    <HistoryButton
      onClick={onClick}
      isDisabled={isDisabled}
      tooltip={<Trans context="Tooltip">Forward in history</Trans>}
    >
      <RightArrowIcon height={20} />
    </HistoryButton>
  );
}
