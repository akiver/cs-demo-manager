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
        'flex max-w-full min-w-32 cursor-default items-center justify-center rounded-4 border border-transparent px-8 py-4 text-caption transition-colors duration-85 select-none',
        isSelected ? 'bg-blue-700 text-white hover:bg-blue-700/90' : 'bg-gray-200 text-gray-700 hover:text-gray-900',
      )}
      title={title}
      aria-pressed={isSelected}
      onClick={onClick}
    >
      <div className="truncate">{children}</div>
    </button>
  );
}
