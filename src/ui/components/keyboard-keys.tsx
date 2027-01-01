import React from 'react';

type Props = {
  keys: string[];
};

export function KeyboardKeys({ keys }: Props) {
  return (
    <div className="flex items-center gap-x-4">
      {keys.map((key) => (
        <div
          key={key}
          className="flex items-center justify-center rounded-4 border border-gray-400 bg-gray-50 px-8 py-4 text-caption font-bold"
        >
          <p>{key}</p>
        </div>
      ))}
    </div>
  );
}
