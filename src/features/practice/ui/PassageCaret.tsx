import { useLayoutEffect, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { computeCaretPosition, type CaretPosition } from '../model/passageView';

const FALLBACK_CAP_HEIGHT = 17.5;

const CARET_TRANSITION = {
  duration: 0.13,
  ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number],
};

let measureCtx: CanvasRenderingContext2D | null = null;

function getMeasureContext() {
  if (!measureCtx) {
    measureCtx = document.createElement('canvas').getContext('2d');
  }
  return measureCtx;
}

interface PassageCaretProps {
  containerRef: RefObject<HTMLDivElement | null>;
  typedCount: number;
  finished: boolean;
}

export function PassageCaret({ containerRef, typedCount, finished }: PassageCaretProps) {
  const reducedMotion = useReducedMotion();
  const [pos, setPos] = useState<CaretPosition>({ x: 0, y: 0, height: 24 });

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;
      const target = resolveTargetChar(container, typedCount);
      if (!target) return;

      const metrics = measureTypography(target);
      const next = computeCaretPosition(metrics.anchor, container.getBoundingClientRect(), metrics.capHeight);
      setPos(prev => (prev.x === next.x && prev.y === next.y && prev.height === next.height ? prev : next));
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
      style={{ height: pos.height }}
      transition={reducedMotion ? { duration: 0 } : CARET_TRANSITION}
    />
  );
}

function resolveTargetChar(container: HTMLDivElement, typedCount: number) {
  const nextChar = container.querySelector<HTMLElement>(`[data-char-index="${typedCount}"]`);
  if (nextChar) {
    return { charEl: nextChar, after: false };
  }
  const allChars = container.querySelectorAll<HTMLElement>('[data-char-index]');
  const lastChar = allChars.item(allChars.length - 1);
  if (!lastChar) return null;
  return { charEl: lastChar, after: true };
}

function measureTypography(target: { charEl: HTMLElement; after?: boolean }) {
  const el = target.charEl;
  const rect = el.getBoundingClientRect();
  const ctx = getMeasureContext();
  const cs = getComputedStyle(el);
  let capHeight = FALLBACK_CAP_HEIGHT;
  let ascent = rect.height * 0.75;

  if (ctx) {
    ctx.font = cs.font;
    const mH = ctx.measureText('H');
    if (mH.actualBoundingBoxAscent > 0) capHeight = mH.actualBoundingBoxAscent;
    if (mH.fontBoundingBoxAscent > 0) ascent = mH.fontBoundingBoxAscent;
  }

  const baselineY = rect.top + ascent;
  return {
    capHeight,
    anchor: { left: target.after ? rect.right : rect.left, baselineY },
  };
}
