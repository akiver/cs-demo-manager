import { roundNumber } from 'csdm/common/math/round-number';
import type { StatFormat } from 'csdm/ui/shared/build-stat-delta';
import { useFormatDecimal } from './use-format-decimal';
import { useFormatNumber } from './use-format-number';

export function useStatFormats() {
  const formatDecimal = useFormatDecimal();
  const formatNumber = useFormatNumber();

  const integerFormat: StatFormat = {
    round: (value) => roundNumber(value),
    format: formatNumber,
  };

  const oneDecimalFormat: StatFormat = {
    round: (value) => roundNumber(value, 1),
    format: formatNumber,
  };

  const twoDecimalsFormat: StatFormat = {
    round: (value) => roundNumber(value, 2),
    format: (value) => formatDecimal(value, 2),
  };

  const percentageFormat: StatFormat = {
    round: (value) => roundNumber(value, 1),
    format: (value) => `${formatNumber(value)}%`,
  };

  return { integerFormat, oneDecimalFormat, twoDecimalsFormat, percentageFormat };
}
