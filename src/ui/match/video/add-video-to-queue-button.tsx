import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { Button, ButtonVariant } from 'csdm/ui/components/buttons/button';
import { useCurrentMatchSequences } from './sequences/use-current-match-sequences';
import { useVideoSettings } from 'csdm/ui/settings/video/use-video-settings';
import { useCurrentMatch } from '../use-current-match';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { useDialog } from 'csdm/ui/components/dialogs/use-dialog';
import { useSequencesRequiredDiskSpace } from './sequences/use-sequences-required-disk-space';
import { ConfirmDialog } from 'csdm/ui/dialogs/confirm-dialog';
import { Game } from 'csdm/common/types/counter-strike';
import type { AddVideoPayload } from 'csdm/common/types/video';
import { isErrorCode } from 'csdm/common/is-error-code';
import { ErrorCode } from 'csdm/common/error-code';
import { AddVideoToQueueErrorDialog } from './add-video-to-queue-error-dialog';
import { getPlaybackErrorMessageFromErrorCode } from '../../shared/get-playback-error-from-error-code';
import { bytesToGigabytes } from 'csdm/common/math/bytes-to-gigabytes';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';

export function AddVideoToQueueButton() {
  const match = useCurrentMatch();
  const sequences = useCurrentMatchSequences();
  const { showDialog } = useDialog();
  const { settings } = useVideoSettings();
  const [isAddingVideoToQueue, setIsAddingVideoToQueue] = useState(false);
  const requiredBytes = useSequencesRequiredDiskSpace();
  const client = useWebSocketClient();
  const navigate = useNavigate();
  const formatNumber = useFormatNumber();

  const addVideoToQueue = async () => {
    try {
      const payload: AddVideoPayload = {
        ...settings,
        checksum: match.checksum,
        game: match.game,
        tickrate: match.tickrate,
        demoPath: match.demoFilePath,
        mapName: match.mapName,
        sequences,
      };
      await client.send({
        name: RendererClientMessageName.AddVideoToQueue,
        payload,
      });
      // Not awaited because the promise never settles when a dialog blocks the navigation.
      void navigate({ to: '/videos' });
    } catch (error) {
      const errorCode = isErrorCode(error) ? error : ErrorCode.UnknownError;
      const message = getPlaybackErrorMessageFromErrorCode(errorCode, match.game);
      showDialog(<AddVideoToQueueErrorDialog>{message}</AddVideoToQueueErrorDialog>);
    }
  };

  const onClick = async () => {
    const tryAddingVideoToQueue = async () => {
      setIsAddingVideoToQueue(true);
      await addVideoToQueue();
      setIsAddingVideoToQueue(false);
    };

    const gigabytes = roundNumber(bytesToGigabytes(requiredBytes), 2);
    if (gigabytes > 40) {
      const requiredGigaBytes = formatNumber(gigabytes);
      showDialog(
        <ConfirmDialog title={<Trans>Disk space warning</Trans>} onConfirm={tryAddingVideoToQueue}>
          <p>
            {match.game === Game.CSGO ? (
              <Trans>
                You will need at least <strong>{requiredGigaBytes}GB</strong> of free disk space to generate the videos.
              </Trans>
            ) : (
              <Trans>
                You will need at least <strong>{requiredGigaBytes}GB</strong> of free disk space on the disk where CS2
                is installed to generate the videos.
              </Trans>
            )}
          </p>
          <p>
            <Trans>Are you sure you want to continue?</Trans>
          </p>
        </ConfirmDialog>,
      );
    } else {
      await tryAddingVideoToQueue();
    }
  };

  const isDisabled = sequences.length === 0 || isAddingVideoToQueue;

  return (
    <Button variant={ButtonVariant.Primary} onClick={onClick} isDisabled={isDisabled}>
      <Trans context="Button">Add to queue</Trans>
    </Button>
  );
}
