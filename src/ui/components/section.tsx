import React from 'react';
import type { ReactNode } from 'react';

type Props = {
  title: ReactNode;
  children: ReactNode;
  caption?: ReactNode;
};

export function Section({ title, caption, children }: Props) {
  return (
    <section className="flex min-w-0 flex-col gap-y-8">
      <div className="flex flex-wrap items-center gap-x-24 gap-y-4">
        <h2 className="text-body-strong">{title}</h2>
        {caption}
      </div>
      {children}
    </section>
  );
}
