import React from 'react';
import type { ReactNode } from 'react';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';

type Props = {
  children: ReactNode;
};

export function CellText({ children }: Props) {
  const formatNumber = useFormatNumber();
  const value = typeof children === 'number' ? formatNumber(children) : children;

  return <p className="selectable text-body-strong">{value}</p>;
}
