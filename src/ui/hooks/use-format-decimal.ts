import { roundNumber } from 'csdm/common/math/round-number';
import { useLocale } from 'csdm/ui/settings/ui/use-locale';

export function useFormatDecimal() {
  const locale = useLocale();

  return (value: number, decimalCount: number) => {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimalCount,
      maximumFractionDigits: decimalCount,
    }).format(roundNumber(value, decimalCount));
  };
}
