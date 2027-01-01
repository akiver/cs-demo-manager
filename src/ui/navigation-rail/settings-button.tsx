import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useSettingsOverlay } from 'csdm/ui/settings/use-settings-overlay';
import { NavigationRailTooltip } from './navigation-rail-tooltip';
import { CogsIcon } from 'csdm/ui/icons/cogs-icon';
import { modifierKey } from '../keyboard/keyboard-shortcut';

export function SettingsButton() {
  const { openSettings } = useSettingsOverlay();

  const onClick = () => {
    openSettings();
  };

  const shortcut = `${modifierKey}+,`;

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
