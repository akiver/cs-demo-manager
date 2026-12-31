import React, { useState, type ReactNode } from 'react';
import { enUS, fr, zhCN, ptBR, de, ru, sl } from '@daypicker/react/locale';
import { type CustomComponents, type DateRange, DayPicker, type Matcher } from '@daypicker/react';
import { parseISO } from 'date-fns';
import { useReducedMotion } from 'motion/react';
import { useLocale } from 'csdm/ui/settings/ui/use-locale';
import { tw } from 'csdm/ui/styles/tw';

function getLocaleObject(locale: string) {
  switch (locale) {
    case 'fr':
      return fr;
    case 'pt-BR':
      return ptBR;
    case 'zh-CN':
      return zhCN;
    case 'de':
      return de;
    case 'ru':
      return ru;
    case 'sl':
      return sl;
    default:
      return enUS;
  }
}

type Props = {
  startDate: string | undefined;
  endDate: string | undefined;
  onRangeChange: (range: DateRange | undefined) => void;
  isDisabled?: boolean;
  footer?: ReactNode;
  variant?: 'primary' | 'secondary';
  highlightedRange?: DateRange;
  lastAvailableDay?: Date;
  startNewRangeOnSelect?: boolean;
  modifiers?: Record<string, Matcher | Matcher[]>;
  DayButton?: CustomComponents['DayButton'];
  defaultMonth?: Date;
  month?: Date;
  onMonthChange?: (month: Date) => void;
};

export function DatePicker({
  isDisabled,
  startDate,
  endDate,
  onRangeChange,
  footer,
  variant = 'primary',
  highlightedRange,
  lastAvailableDay,
  startNewRangeOnSelect,
  modifiers,
  DayButton,
  defaultMonth,
  month,
  onMonthChange,
}: Props) {
  const [today] = useState(() => new Date());
  const lastDay = lastAvailableDay ?? today;
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();
  const range: DateRange = {
    from: startDate ? parseISO(startDate) : undefined,
    to: endDate ? parseISO(endDate) : undefined,
  };
  const csgoReleaseDate = new Date(2011, 10, 30); // Wednesday 30 November 2011, CSGO private beta release date

  return (
    <DayPicker
      data-variant={variant}
      components={DayButton && { DayButton }}
      modifiers={{ ...modifiers, highlighted: highlightedRange }}
      modifiersClassNames={{ highlighted: tw`bg-blue-700/60` }}
      disabled={isDisabled || { after: lastDay }}
      resetOnSelect={startNewRangeOnSelect}
      defaultMonth={range.to ?? range.from ?? defaultMonth}
      month={month}
      onMonthChange={onMonthChange}
      mode="range"
      footer={footer}
      showOutsideDays={true}
      animate={!shouldReduceMotion}
      captionLayout="dropdown"
      selected={range}
      onSelect={onRangeChange}
      startMonth={new Date(csgoReleaseDate.getFullYear(), 0)}
      endMonth={lastDay}
      hidden={{
        before: csgoReleaseDate,
      }}
      locale={getLocaleObject(locale)}
    />
  );
}
