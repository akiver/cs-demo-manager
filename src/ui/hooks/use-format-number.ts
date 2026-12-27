import { useLocale } from 'csdm/ui/settings/ui/use-locale';

export function useFormatNumber() {
  const locale = useLocale();
  const formatter = new Intl.NumberFormat(locale);

  return (value: number) => {
    return formatter.format(value);
  };
}
