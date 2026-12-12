import { cx } from '../../lib/cx';

/** A proscenium arch, the frame around a stage, beside the wordmark. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx('font-display inline-flex items-center gap-2 tracking-tight', className)}>
      <svg viewBox="0 0 24 24" className="size-[1.1em]" aria-hidden fill="none">
        <path d="M3 22V11a9 9 0 0 1 18 0v11" stroke="currentColor" strokeWidth="2.2" />
        <path d="M8 22v-10a4 4 0 0 1 8 0v10" stroke="currentColor" strokeOpacity="0.5" />
      </svg>
      Proscenium
    </span>
  );
}
