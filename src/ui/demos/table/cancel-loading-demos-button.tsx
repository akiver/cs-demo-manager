import React, { useState } from 'react';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { CancelButton } from 'csdm/ui/components/buttons/cancel-button';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';

export function CancelLoadingDemosButton() {
  const client = useWebSocketClient();
  const [isCancelling, setIsCancelling] = useState(false);

  const onClick = async () => {
    setIsCancelling(true);
    await client.send({
      name: RendererClientMessageName.CancelFetchDemosTable,
    });
  };

  return <CancelButton onClick={onClick} isDisabled={isCancelling} />;
}
