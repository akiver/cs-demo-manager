import React, { useEffect, useRef } from 'react';
import { useLingui } from '@lingui/react/macro';
import type { TextInputHandlers } from 'csdm/ui/components/inputs/text-input';
import { TextInput } from 'csdm/ui/components/inputs/text-input';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';
import { useShortcutLabel } from 'csdm/ui/keyboard/use-shortcut-label';

type Props = {
  onChange: (text: string) => void;
  value: string;
  isDisabled?: boolean;
};

export function TextInputFilter({ value, onChange, isDisabled }: Props) {
  const ref = useRef<TextInputHandlers>(null);
  const { t } = useLingui();
  const shortcut = useShortcutLabel('focusFilter');

  useKeyboardShortcut('focusFilter', () => {
    ref.current?.focus();
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        ref.current?.blur();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <div>
      <TextInput
        ref={ref}
        type="search"
        placeholder={t({
          context: 'Input placeholder',
          message: `Filter… (${shortcut})`,
        })}
        onChange={handleChange}
        value={value}
        isDisabled={isDisabled}
      />
    </div>
  );
}
