import { useLayoutEffect, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { computeCaretPosition } from '../model/passageView';

const CARET_HEIGHT = 28;
const CARET_WIDTH = 3.5;

const CARET_TRANSITION = {
  duration: 0.13,
  ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number],
};

interface PassageCaretProps {
  containerRef: RefObject<HTMLDivElement | null>;
  typedCount: number;
  finished: boolean;
}

export function PassageCaret({ containerRef, typedCount, finished }: PassageCaretProps) {
  const reducedMotion = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;

      const anchor = resolveAnchorRect(container, typedCount);
      if (!anchor) return;

      const next = computeCaretPosition(anchor, container.getBoundingClientRect(), CARET_HEIGHT);
      setPos(prev => (prev.x === next.x && prev.y === next.y ? prev : next));
    };

    measure();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, typedCount, finished]);

  return (
    <motion.span
      aria-hidden="true"
      className="sheet-floating-caret"
      initial={false}
      animate={{ x: pos.x, y: pos.y }}
      style={{ height: CARET_HEIGHT }}
      transition={reducedMotion ? { duration: 0 } : CARET_TRANSITION}
    />
  );
}

function resolveAnchorRect(container: HTMLDivElement, typedCount: number) {
  const nextChar = container.querySelector<HTMLElement>(`[data-char-index="${typedCount}"]`);
  if (nextChar) {
    const rect = nextChar.getBoundingClientRect();
    return { left: rect.left - CARET_WIDTH / 2, top: rect.top, height: rect.height };
  }

  const allChars = container.querySelectorAll<HTMLElement>('[data-char-index]');
  const lastChar = allChars.item(allChars.length - 1);
  if (!lastChar) return null;
  const lastRect = lastChar.getBoundingClientRect();
  return { left: lastRect.right - CARET_WIDTH / 2, top: lastRect.top, height: lastRect.height };
}
