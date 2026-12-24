import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { computeAnchorOffset } from '../model/passageView';

interface CaretIndicatorProps {
  slotNode: HTMLSpanElement | null;
  containerRef: RefObject<HTMLDivElement | null>;
  resetKey: string;
}

export function CaretIndicator({ slotNode, containerRef, resetKey }: CaretIndicatorProps) {
  const elRef = useRef<HTMLSpanElement>(null);
  const slotNodeRef = useRef<HTMLSpanElement | null>(slotNode);
  const placedKeyRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    slotNodeRef.current = slotNode;
    const animate = placedKeyRef.current === resetKey;
    applyTransform(elRef.current, slotNode, containerRef.current, animate);
    placedKeyRef.current = resetKey;
  }, [slotNode, resetKey, containerRef]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const snapToLayout = () => applyTransform(elRef.current, slotNodeRef.current, container, false);
    const observer = new ResizeObserver(snapToLayout);
    observer.observe(container);
    void document.fonts?.ready.then(snapToLayout);
    return () => observer.disconnect();
  }, [containerRef]);

  return (
    <span ref={elRef} aria-hidden="true" className="sheet-floating-caret">
      <span className="caret-visual" />
    </span>
  );
}

function applyTransform(
  el: HTMLSpanElement | null,
  slot: HTMLSpanElement | null,
  container: HTMLDivElement | null,
  animate: boolean,
) {
  if (!el || !slot || !container) return;

  const slotRect = slot.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const { x, y } = computeAnchorOffset(slotRect, containerRect);

  if (!animate) el.classList.add('no-transition');
  el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  if (!animate) {
    void el.offsetWidth;
    el.classList.remove('no-transition');
  }
}
