import { useLocale } from 'csdm/ui/settings/ui/use-locale';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

type Options = {
  showUnit?: boolean;
};

export function useFormatTimeToDamage({ showUnit = true }: Options = {}) {
  const locale = useLocale();

  return (milliseconds: number | null): string => {
    if (milliseconds === null) {
      return EMPTY_VALUE;
    }

    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
      ...(showUnit && { style: 'unit', unit: 'millisecond', unitDisplay: 'short' }),
    }).format(milliseconds);
  };
}
