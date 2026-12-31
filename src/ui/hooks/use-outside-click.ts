import { useEffect, useRef } from 'react';

type Callback = (event: MouseEvent) => void;

function isInsidePopupAbove(target: Node, element: HTMLElement) {
  const portal = target instanceof Element ? target.closest('[data-base-ui-portal]') : null;

  return portal !== null && !portal.contains(element);
}

export function useOutsideClick<ElementType extends HTMLElement>(callback: Callback) {
  const ref = useRef<ElementType>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const { target } = event;
      if (!ref.current || !(target instanceof Node) || ref.current.contains(target)) {
        return;
      }

      // The options of a select are rendered in the body, so a click on one of them is not a click outside.
      if (isInsidePopupAbove(target, ref.current)) {
        return;
      }

      callback(event);
    };

    window.addEventListener('click', onClick, true);

    return () => {
      window.removeEventListener('click', onClick, true);
    };
  }, [ref, callback]);

  return ref;
}
