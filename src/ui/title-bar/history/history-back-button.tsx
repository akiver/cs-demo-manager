import React, { useEffect, useState } from 'react';
import { useLocation, useRouter } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { HistoryButton } from './history-button';
import { LeftArrowIcon } from 'csdm/ui/icons/left-arrow-icon';

export function HistoryBackButton() {
  const location = useLocation();
  const { history } = useRouter();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    const onLocationChanged = async () => {
      // The router updates the browser history asynchronously, make sure it's up to date before reading it.
      history.flush();
      const canGoBack: boolean = await window.csdm.canGoBack();
      setCanGoBack(canGoBack);
    };

    void onLocationChanged();
  }, [history, location]);

  const onClick = () => {
    history.back();
  };
  const isDisabled = !canGoBack;

  return (
    <HistoryButton onClick={onClick} isDisabled={isDisabled} tooltip={<Trans context="Tooltip">Back in history</Trans>}>
      <LeftArrowIcon height={20} />
    </HistoryButton>
  );
}
