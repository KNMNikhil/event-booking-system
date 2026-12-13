import { SlidersHorizontal, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../lib/cx';
import { DateStrip } from './DateStrip';
import { activeFilters, datePresets, SORTS, type ViewKey } from './filters';
import { PriceRange } from './PriceRange';

interface Props {
  params: URLSearchParams;
  venues: string[];
  /** Days with an event, and the dearest ticket, among everything that can be filtered. */
  busyDays: Set<string>;
  priceCeiling: number;
  onChange: (changes: Partial<Record<ViewKey, string>>) => void;
  onClear: () => void;
}

const Caption = ({ children }: { children: ReactNode }) => (
  <p className="text-ink-muted mb-2 text-[11px] font-semibold tracking-[0.16em] uppercase">
    {children}
  </p>
);

export function FilterBar(props: Props) {
  const { params, venues, busyDays, priceCeiling, onChange, onClear } = props;
  const [expanded, setExpanded] = useState(false);
  const chips = activeFilters(params);
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const field = (key: ViewKey) => ({
    value: params.get(key) ?? '',
    onChange: (event: { target: { value: string } }) => onChange({ [key]: event.target.value }),
  });
  const box =
    'border-line bg-canvas focus-within:border-ink h-11 w-full rounded-xl border px-3.5 text-sm';

  return (
    <div className="mb-8">
      <Button
        variant="secondary"
        size="sm"
        className="mb-3 lg:hidden"
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
      >
        <SlidersHorizontal className="size-4" aria-hidden /> Filters
      </Button>

      <div
        className={cx(
          'border-line bg-surface shadow-soft rounded-3xl border lg:block',
          expanded ? 'animate-rise block' : 'hidden',
        )}
      >
        <div className="grid gap-6 p-5 md:grid-cols-3 md:items-end">
          <div>
            <Caption>Where</Caption>
            <input
              aria-label="Venue"
              placeholder="Any venue"
              list="venues"
              className={cx(box, 'outline-none')}
              {...field('venue')}
            />
            <datalist id="venues">
              {venues.map((venue) => (
                <option key={venue} value={venue} />
              ))}
            </datalist>
          </div>

          <div>
            <Caption>Price</Caption>
            <PriceRange
              min={params.get('minPrice') ?? ''}
              max={params.get('maxPrice') ?? ''}
              ceiling={priceCeiling}
              onChange={onChange}
            />
          </div>

          <div>
            <Caption>Show</Caption>
            <div className="flex items-center gap-3">
              <select aria-label="Sort by" className={box} {...field('sort')}>
                {SORTS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="bg-line checked:bg-ink after:bg-surface relative h-5 w-9 cursor-pointer appearance-none rounded-full transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:transition-transform checked:after:translate-x-4"
                  checked={params.get('available') === '1'}
                  onChange={(event) => onChange({ available: event.target.checked ? '1' : '' })}
                />
                Hide sold out
              </label>
            </div>
          </div>
        </div>

        <div className="border-line border-t p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <Caption>When</Caption>
            <div className="border-line bg-canvas flex rounded-full border p-1">
              {datePresets().map((preset) => {
                const on = from === preset.from && to === preset.to;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onChange({ from: preset.from, to: preset.to })}
                    className={cx(
                      'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                      on ? 'bg-ink text-on-ink' : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
          <DateStrip from={from} to={to} busy={busyDays} onChange={onChange} />
        </div>

        {/* Always here at one height, so choosing a filter never pushes anything around. */}
        <div className="border-line flex h-16 items-center gap-3 border-t px-5">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            {chips.length === 0 && <p className="text-ink-muted text-sm">No filters applied</p>}
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                aria-label={`Remove filter: ${chip.label}`}
                onClick={() => onChange({ [chip.key]: '' })}
                className="bg-accent-soft hover:bg-line animate-fade inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap"
              >
                {chip.label}
                <X className="size-3" aria-hidden />
              </button>
            ))}
          </div>
          <Button variant="ghost" size="sm" disabled={chips.length === 0} onClick={onClear}>
            Clear filters
          </Button>
        </div>
      </div>
    </div>
  );
}
