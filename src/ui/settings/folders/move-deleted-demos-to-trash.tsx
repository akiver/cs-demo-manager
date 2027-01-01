import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Switch } from 'csdm/ui/components/inputs/switch';
import { SettingsEntry } from 'csdm/ui/settings/settings-entry';
import { useSettings } from 'csdm/ui/settings/use-settings';
import { useUpdateSettings } from 'csdm/ui/settings/use-update-settings';

export function MoveDeletedDemosToTrash() {
  const { moveDeletedDemosToTrash } = useSettings();
  const updateSettings = useUpdateSettings();

  const onChange = async (isChecked: boolean) => {
    await updateSettings({
      moveDeletedDemosToTrash: isChecked,
    });
  };

  return (
    <SettingsEntry
      interactiveComponent={<Switch isChecked={moveDeletedDemosToTrash} onChange={onChange} />}
      description={<Trans>When disabled, deleted demos are permanently removed from your filesystem.</Trans>}
      title={<Trans context="Settings title">Move deleted demos to the trash</Trans>}
    />
  );
}
