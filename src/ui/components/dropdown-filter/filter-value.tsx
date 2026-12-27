import React from 'react';
import type { ReactNode } from 'react';
import clsx from 'clsx';

type Props = {
  isSelected: boolean;
  children: ReactNode;
  title?: string;
  onClick: () => void;
};

export function FilterValue({ isSelected, onClick, children, title }: Props) {
  return (
    <button
      className={clsx(
        'flex max-w-full min-w-32 cursor-default items-center justify-center rounded-4 border px-8 py-4 text-caption select-none hover:text-gray-900',
        isSelected
          ? 'border-gray-400 bg-gray-50 text-gray-900 hover:bg-gray-100'
          : 'border-transparent bg-gray-200 text-gray-700',
      )}
      title={title}
      aria-pressed={isSelected}
      onClick={onClick}
    >
      <div className="truncate">{children}</div>
    </button>
  );
}
