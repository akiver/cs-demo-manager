import React from 'react';
import { FilterValue } from 'csdm/ui/components/dropdown-filter/filter-value';
import type { Data, TableInstance } from 'csdm/ui/components/table/table-types';

type Props<DataType extends Data> = {
  columnId: string;
  label: string;
  table: TableInstance<DataType>;
  tables?: TableInstance<DataType>[];
};

export function ColumnVisibility<DataType extends Data>({ table, columnId, label, tables = [] }: Props<DataType>) {
  const isVisible = table.isColumnVisible(columnId);

  const onClick = () => {
    const allTables = [table, ...tables];
    for (const table of allTables) {
      if (isVisible) {
        table.hideColumn(columnId);
      } else {
        table.showColumn(columnId);
      }
    }
  };

  return (
    <FilterValue isSelected={isVisible} onClick={onClick}>
      {label}
    </FilterValue>
  );
}
