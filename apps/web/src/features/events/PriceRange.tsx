import { formatPrice } from '../../lib/format';

const STEP = 50;

interface Props {
  min: string;
  max: string;
  /** The dearest ticket on offer, rounded up. */
  ceiling: number;
  onChange: (range: { minPrice: string; maxPrice: string }) => void;
}

/** One track with two handles. A handle resting at its end means "no limit". */
export function PriceRange({ min, max, ceiling, onChange }: Props) {
  const low = min ? Math.min(Number(min), ceiling) : 0;
  const high = max ? Math.min(Number(max), ceiling) : ceiling;
  const set = (nextLow: number, nextHigh: number) =>
    onChange({
      minPrice: nextLow > 0 ? String(nextLow) : '',
      maxPrice: nextHigh < ceiling ? String(nextHigh) : '',
    });
  const input = 'range absolute inset-0 h-full w-full';

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-ink-muted text-[11px] font-semibold tracking-[0.16em] uppercase">
          Price
        </p>
        <p className="tabular text-xs font-semibold">
          {formatPrice(low)} – {formatPrice(high)}
        </p>
      </div>
      <div className="relative mx-1 my-2.5 h-6">
        <div className="bg-line absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full" />
        <div
          className="bg-ink absolute top-1/2 h-1 -translate-y-1/2 rounded-full"
          style={{
            left: `${(low / ceiling) * 100}%`,
            right: `${100 - (high / ceiling) * 100}%`,
          }}
        />
        <input
          type="range"
          aria-label="Min price"
          className={input}
          min={0}
          max={ceiling}
          step={STEP}
          value={low}
          onChange={(event) => set(Math.min(Number(event.target.value), high), high)}
        />
        <input
          type="range"
          aria-label="Max price"
          className={input}
          min={0}
          max={ceiling}
          step={STEP}
          value={high}
          onChange={(event) => set(low, Math.max(Number(event.target.value), low))}
        />
      </div>
    </div>
  );
}
