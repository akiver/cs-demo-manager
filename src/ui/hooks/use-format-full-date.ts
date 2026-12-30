import { useLocale } from 'csdm/ui/settings/ui/use-locale';
import { useUiSettings } from 'csdm/ui/settings/ui/use-ui-settings';

export function useFormatFullDate() {
  const locale = useLocale();
  const { dateTimezone } = useUiSettings();

  return (date: string) => {
    // The date format of the settings is ignored on purpose, because it may not contain the time.
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: dateTimezone,
    }).format(new Date(date));
  };
}
