import React, { type ReactNode } from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { KebabMenu, KebabMenuItem } from 'csdm/ui/components/kebab-menu';
import { useClipboard } from 'csdm/ui/hooks/use-clipboard';
import { useCurrentMatchSequences } from './sequences/use-current-match-sequences';
import { useVideoSettings } from 'csdm/ui/settings/video/use-video-settings';
import { useCurrentMatch } from '../use-current-match';
import type { VideoCommandConfig } from 'csdm/cli/commands/video-command';
import type { SaveDialogOptions } from 'electron';
import { useShowToast } from 'csdm/ui/components/toasts/use-show-toast';
import { defaultSettings } from 'csdm/node/settings/default-settings';
import { useDispatch } from 'csdm/ui/store/use-dispatch';
import { deleteSequences } from './sequences/sequences-actions';
import { ErrorCode } from 'csdm/common/error-code';
import { isSuccessResult } from 'csdm/preload/preload-result';
import { buildVideoCliCommand } from 'csdm/common/video/build-video-cli-command';

function useGetVideoCommandConfig(): () => VideoCommandConfig {
  const sequences = useCurrentMatchSequences();
  const { settings } = useVideoSettings();
  const match = useCurrentMatch();

  return () => {
    return {
      demoPath: match.demoFilePath,
      outputFolderPath: settings.outputFolderPath,
      recordingSystem: settings.recordingSystem,
      recordingOutput: settings.recordingOutput,
      encoderSoftware: settings.encoderSoftware,
      width: settings.width,
      height: settings.height,
      framerate: settings.framerate,
      closeGameAfterRecording: settings.closeGameAfterRecording,
      keepRawFilesOnGameError: settings.keepRawFilesOnGameError,
      trueView: settings.trueView,
      concatenateSequences: settings.concatenateSequences,
      outputFileName: settings.outputFileName,
      ffmpegSettings: settings.ffmpegSettings,
      sequences,
    };
  };
}

export function VideoActionsMenu() {
  const { copyToClipboard } = useClipboard();
  const showToast = useShowToast();
  const getVideoCommandConfig = useGetVideoCommandConfig();
  const { updateSettings } = useVideoSettings();
  const dispatch = useDispatch();
  const match = useCurrentMatch();
  const sequences = useCurrentMatchSequences();
  const { t } = useLingui();

  const onCopyClick = async () => {
    await copyToClipboard(JSON.stringify(getVideoCommandConfig(), null, 2));
  };

  const exportConfigFile = async (): Promise<string | undefined> => {
    const options: SaveDialogOptions = {
      defaultPath: 'video.json',
      filters: [{ name: 'JSON', extensions: ['json'] }],
    };
    const { canceled, filePath } = await window.csdm.showSaveDialog(options);
    if (canceled || !filePath) {
      return;
    }

    const result = await window.csdm.writeJsonFile(filePath, JSON.stringify(getVideoCommandConfig(), null, 2));
    if (isSuccessResult(result)) {
      return filePath;
    }

    let message: ReactNode;
    switch (result.error.code) {
      case ErrorCode.InvalidJson:
        message = <Trans>The exported data is not valid JSON.</Trans>;
        break;
      case ErrorCode.InvalidFileExtension:
        message = (
          <Trans>
            The file extension must be <strong>.json</strong>
          </Trans>
        );
        break;
      default:
        message = <Trans>An error occurred</Trans>;
        break;
    }

    showToast({
      id: 'export-video-json-error',
      content: message,
      type: 'error',
    });
  };

  const onExportClick = async () => {
    const filePath = await exportConfigFile();
    if (!filePath) {
      return;
    }

    showToast({
      id: 'export-video-json-success',
      content: <Trans context="Toast">File created, click here to reveal it</Trans>,
      type: 'success',
      onClick: () => {
        window.csdm.browseToFile(filePath);
      },
    });
  };

  const onExportAsCliCommandClick = async () => {
    const filePath = await exportConfigFile();
    if (!filePath) {
      return;
    }

    await navigator.clipboard.writeText(buildVideoCliCommand(filePath, window.csdm.isWindows));
    showToast({
      id: 'export-video-cli-command-success',
      content: <Trans context="Toast">Command copied to clipboard, click here to reveal its config file</Trans>,
      type: 'success',
      onClick: () => {
        window.csdm.browseToFile(filePath);
      },
    });
  };

  const onDeleteSequencesClick = () => {
    dispatch(
      deleteSequences({
        demoFilePath: match.demoFilePath,
      }),
    );
  };

  const onResetSettingsClick = async () => {
    await updateSettings(defaultSettings.video);
  };

  const hasSequences = sequences.length > 0;

  return (
    <KebabMenu label={t`Video actions`}>
      <KebabMenuItem onClick={onCopyClick} isDisabled={!hasSequences}>
        <Trans context="Button">Copy as JSON</Trans>
      </KebabMenuItem>
      <KebabMenuItem onClick={onExportClick} isDisabled={!hasSequences}>
        <Trans context="Button">Export as JSON</Trans>
      </KebabMenuItem>
      <KebabMenuItem onClick={onExportAsCliCommandClick} isDisabled={!hasSequences}>
        <Trans context="Button">Export as CLI command</Trans>
      </KebabMenuItem>
      <KebabMenuItem onClick={onDeleteSequencesClick} isDisabled={!hasSequences}>
        <Trans context="Button">Delete sequences</Trans>
      </KebabMenuItem>
      <KebabMenuItem onClick={onResetSettingsClick}>
        <Trans context="Button">Reset settings</Trans>
      </KebabMenuItem>
    </KebabMenu>
  );
}
