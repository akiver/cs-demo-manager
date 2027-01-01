import React from 'react';
import type { ReactNode } from 'react';
import { FilterGroup } from './filter-group';

type Props = {
  name: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
};

export function FilterCategory({ name, children, actions }: Props) {
  return (
    <FilterGroup name={name} actions={actions}>
      <div className="flex max-h-[150px] flex-wrap gap-8 overflow-auto py-4">{children}</div>
    </FilterGroup>
  );
}
