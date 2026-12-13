import { useCallback, useEffect, useState } from 'react';

/** Where the slot sits below the top of the card, in pixels. */
export const SLOT = 20;
/** The card with the whole ticket standing out of it, at full size. */
const WHOLE = 750;
const BUTTON_ROOM = 64;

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
 * Places the printer on screen. Its size is settled from the window alone, so it never
 * zooms; it only slides down to make room as the ticket comes out above it.
 */
export function useStage(printed: boolean) {
  const [paper, setPaper] = useState<HTMLDivElement | null>(null);
  const [paperHeight, setPaperHeight] = useState(0);
  useEffect(() => {
    if (!paper || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => setPaperHeight(paper.offsetHeight));
    watch.observe(paper);
    return () => watch.disconnect();
  }, [paper]);
  const paperRef = useCallback((element: HTMLDivElement | null) => setPaper(element), []);

  const view = useViewport();
  const width = Math.min(320, view.width - 32);
  const scale = Math.min(1, (view.width - 24) / width, (view.height - BUTTON_ROOM - 40) / WHOLE);
  const shift =
    printed && paperHeight ? (scale * (paperHeight - SLOT)) / 2 - BUTTON_ROOM / 2 + 8 : 0;

  return { paper, paperRef, width, scale, shift };
}
