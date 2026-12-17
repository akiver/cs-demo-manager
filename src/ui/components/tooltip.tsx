import type { ReactNode } from 'react';
import ReactDOM from 'react-dom';
import React, { cloneElement, useState } from 'react';
import type { Middleware, MiddlewareData, Strategy } from '@floating-ui/react';
import clsx from 'clsx';
import {
  offset,
  shift,
  autoUpdate,
  useFloating,
  useInteractions,
  useHover,
  useFocus,
  useRole,
  autoPlacement,
  useMergeRefs,
  useClientPoint,
  safePolygon,
} from '@floating-ui/react';

type Placement = 'top' | 'right' | 'bottom' | 'left';

// The shift middleware moves the tooltip to keep it inside the window, the arrow is moved back by the same amount to keep
// pointing at the reference element.
function getArrowOffset(placement: string, middlewareData: MiddlewareData) {
  const shift = middlewareData.shift;
  if (shift === undefined) {
    return 0;
  }

  return placement === 'top' || placement === 'bottom' ? -shift.x : -shift.y;
}

type WrapperProps = {
  placement: Placement;
  x: number;
  y: number;
  strategy: Strategy;
  arrowOffset: number;
  children: ReactNode;
  refs: ReturnType<typeof useFloating>['refs'];
  getFloatingProps: ReturnType<typeof useInteractions>['getFloatingProps'];
};

function Wrapper({ x, y, refs, children, strategy, placement, arrowOffset, getFloatingProps }: WrapperProps) {
  const arrowClasses: Record<Placement, string> = {
    right: 'tooltip-right',
    left: 'tooltip-left',
    top: 'tooltip-top',
    bottom: 'tooltip-bottom',
  };
  const arrowClassName = arrowClasses[placement] ?? '';
  // Destructuring assignment to avoid false react compiler linting error.
  // https://github.com/facebook/react/issues/34775#issuecomment-3558154592
  const { setFloating } = refs;

  return (
    <div
      ref={setFloating}
      className={clsx(
        'z-10 rounded-4 border border-gray-400 bg-gray-75 p-8 transition-opacity duration-300 select-none',
        arrowClassName,
      )}
      style={
        {
          position: strategy,
          top: y,
          left: x,
          '--tooltip-arrow-offset': `${arrowOffset}px`,
        } as React.CSSProperties
      }
      {...getFloatingProps()}
    >
      {children}
    </div>
  );
}

type Props = {
  children: React.ReactElement<Record<string, unknown>>;
  content: ReactNode;
  placement?: Placement;
  delay?: number;
  renderInPortal?: boolean;
  isEnabled?: boolean;
  keepOpenOnHover?: boolean; // Keeps the tooltip open while the cursor is over it
};

export function Tooltip({
  children,
  content,
  delay = 500, // 500ms is the default on Windows/Linux. It's 2000ms on macOS but it's too long and annoying.
  placement,
  renderInPortal,
  isEnabled = true,
  keepOpenOnHover = false,
}: Props) {
  const [isVisible, setIsVisible] = useState(false);

  const middleware: Middleware[] = [offset(6), shift()];
  if (placement === undefined) {
    middleware.push(
      autoPlacement({
        allowedPlacements: ['bottom', 'left', 'right', 'top'],
        alignment: 'start',
      }),
    );
  }

  const {
    x,
    y,
    strategy,
    context,
    refs,
    middlewareData,
    placement: finalPlacement,
  } = useFloating({
    placement,
    open: isVisible,
    onOpenChange: setIsVisible,
    middleware: middleware,
    whileElementsMounted: autoUpdate,
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, {
      delay: {
        open: delay,
        close: 0,
      },
      handleClose: keepOpenOnHover ? safePolygon() : null,
    }),
    useFocus(context),
    useRole(context, { role: 'tooltip' }),
  ]);

  // oxlint-disable-next-line typescript/no-explicit-any
  const ref = useMergeRefs([refs.setReference, (children as any).ref]);

  if (!isEnabled) {
    return children;
  }

  const node = (
    <Wrapper
      refs={refs}
      strategy={strategy}
      x={x}
      y={y}
      placement={finalPlacement as Placement}
      arrowOffset={getArrowOffset(finalPlacement, middlewareData)}
      getFloatingProps={getFloatingProps}
    >
      {content}
    </Wrapper>
  );

  return (
    <>
      {cloneElement(children, getReferenceProps({ ref, ...children.props }))}
      {isVisible ? (renderInPortal ? ReactDOM.createPortal(node, document.body) : node) : null}
    </>
  );
}

type Options = {
  isVisible: boolean;
  children: React.ReactNode;
  placement?: Placement;
};

export function useTooltip({ children, placement = 'top', isVisible }: Options) {
  const { x, y, strategy, context, refs, middlewareData } = useFloating({
    placement,
    open: isVisible,
    middleware: [offset(16), shift()],
    whileElementsMounted: autoUpdate,
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([useClientPoint(context)]);

  const node = (
    <Wrapper
      refs={refs}
      strategy={strategy}
      x={x}
      y={y}
      placement={placement}
      arrowOffset={getArrowOffset(placement, middlewareData)}
      getFloatingProps={getFloatingProps}
    >
      {children}
    </Wrapper>
  );

  return { refs, getReferenceProps, node };
}
