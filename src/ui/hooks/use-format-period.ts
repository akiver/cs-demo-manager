import type { Period } from 'csdm/common/types/period';
import { useFormatDay } from 'csdm/ui/hooks/use-format-day';

export function useFormatPeriod() {
  const formatDay = useFormatDay();

  return ({ startDate, endDate }: Period) => {
    return startDate === endDate ? formatDay(startDate) : `${formatDay(startDate)} - ${formatDay(endDate)}`;
  };
}
