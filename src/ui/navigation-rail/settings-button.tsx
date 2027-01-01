import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useSettingsOverlay } from 'csdm/ui/settings/use-settings-overlay';
import { NavigationRailTooltip } from './navigation-rail-tooltip';
import { CogsIcon } from 'csdm/ui/icons/cogs-icon';
import { useShortcutLabel } from 'csdm/ui/keyboard/use-shortcut-label';

export function SettingsButton() {
  const { openSettings } = useSettingsOverlay();
  const shortcut = useShortcutLabel('openSettings');

  const onClick = () => {
    openSettings();
  };

  return (
    <NavigationRailTooltip content={<Trans>Settings ({shortcut})</Trans>}>
      <button
        className="flex w-full cursor-pointer flex-col items-center border border-transparent py-4 text-gray-400 no-underline outline-hidden transition-all duration-85 hover:text-gray-900"
        onClick={onClick}
      >
        <div className="flex w-32 justify-center">
          <CogsIcon />
        </div>
      </button>
    </NavigationRailTooltip>
  );
}
