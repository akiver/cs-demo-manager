import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Switch } from 'csdm/ui/components/inputs/switch';
import { SettingsEntry } from 'csdm/ui/settings/settings-entry';
import { usePlaybackSettings } from './use-playback-settings';

export function LowlightsIncludeDamages() {
  const { lowlights, updateSettings } = usePlaybackSettings();

  const onChange = async (isChecked: boolean) => {
    await updateSettings({
      lowlights: {
        includeDamages: isChecked,
      },
    });
  };

  return (
    <SettingsEntry
      interactiveComponent={<Switch isChecked={lowlights.includeDamages} onChange={onChange} />}
      description={
        <span>
          <Trans>Lowlights also include damage above 40 HP that did not lead to the player's death</Trans>
        </span>
      }
      title={<Trans context="Settings title">Include damage (lowlights)</Trans>}
    />
  );
}
