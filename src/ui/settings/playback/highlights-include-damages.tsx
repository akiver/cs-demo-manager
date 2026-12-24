import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Switch } from 'csdm/ui/components/inputs/switch';
import { SettingsEntry } from 'csdm/ui/settings/settings-entry';
import { usePlaybackSettings } from './use-playback-settings';

export function HighlightsIncludeDamages() {
  const { highlights, updateSettings } = usePlaybackSettings();

  const onChange = async (isChecked: boolean) => {
    await updateSettings({
      highlights: {
        includeDamages: isChecked,
      },
    });
  };

  return (
    <SettingsEntry
      interactiveComponent={<Switch isChecked={highlights.includeDamages} onChange={onChange} />}
      description={
        <span>
          <Trans>Highlights also include damage above 40 HP that did not lead to a kill</Trans>
        </span>
      }
      title={<Trans context="Settings title">Include damage (highlights)</Trans>}
    />
  );
}
