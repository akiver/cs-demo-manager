import React, { type ReactNode } from 'react';
import { Message } from './message';

type Props = {
  message: ReactNode;
};

export function LoadingMessage({ message }: Props) {
  return (
    <div className="flex flex-1 animate-delayed-fade-in">
      <Message message={message} />
    </div>
  );
}
