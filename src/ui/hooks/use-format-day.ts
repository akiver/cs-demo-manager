import { format, parseISO } from 'date-fns';
import { removeTimeFromDateFormat } from 'csdm/common/date/remove-time-from-date-format';
import { useLocale } from 'csdm/ui/settings/ui/use-locale';
import { useUiSettings } from 'csdm/ui/settings/ui/use-ui-settings';

export function useFormatDay() {
  const locale = useLocale();
  const { dateFormat } = useUiSettings();
  const dayFormat = dateFormat ? removeTimeFromDateFormat(dateFormat) : '';

  return (day: string) => {
    const date = parseISO(day);
    if (dayFormat !== '') {
      try {
        return format(date, dayFormat);
      } catch (error) {
        // fallback to default formatting if the custom format is invalid
      }
    }

    return new Intl.DateTimeFormat(locale).format(date);
  };
}
