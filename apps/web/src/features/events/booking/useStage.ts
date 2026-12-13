import { useCallback, useEffect, useState } from 'react';
import type { Phase } from './useBookingSequence';

/** Where the slot sits below the top of the card, in pixels. */
export const SLOT = 20;
const LINK_ROOM = 64;

function useSize<Element extends HTMLElement>() {
  const [height, setHeight] = useState(0);
  const [node, setNode] = useState<Element | null>(null);
  useEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => setHeight(node.offsetHeight));
    watch.observe(node);
    return () => watch.disconnect();
  }, [node]);
  const ref = useCallback((element: Element | null) => setNode(element), []);
  return [ref, height] as const;
}

function useViewport() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const resize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  return size;
}

/**
 * The "camera": centred on the card while choosing, moved in while the ticket starts to
 * print, then pulled back until the card and the whole ticket fit the screen together.
 */
export function useStage(phase: Phase, pulledBack: boolean) {
  const [cardRef, cardHeight] = useSize<HTMLDivElement>();
  const [paperRef, paperHeight] = useSize<HTMLDivElement>();
  const view = useViewport();
  const width = Math.min(320, view.width - 32);
  const widest = (view.width - 24) / width;

  let scale = 1;
  let shift = 0;
  if (phase === 'printing' && !pulledBack) {
    scale = Math.min(1.22, widest);
    shift = Math.max(0, view.height / 2 - 28 - (cardHeight * scale) / 2);
  } else if (phase === 'printing' || phase === 'ready') {
    const whole = paperHeight - SLOT + cardHeight;
    scale = Math.min(1.1, widest, (view.height - LINK_ROOM - 40) / Math.max(1, whole));
    shift = (scale * (paperHeight - SLOT)) / 2 - (paperHeight ? LINK_ROOM / 2 - 8 : 0);
  }

  return { cardRef, paperRef, paperHeight, width, scale, shift };
}
