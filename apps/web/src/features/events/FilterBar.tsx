import { EVENT_CATEGORIES } from '@ebs/shared';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../lib/cx';
import { capitalise } from '../../lib/format';
import { activeFilters, datePresets, SORTS, type ViewKey } from './filters';

interface Props {
  params: URLSearchParams;
  venues: string[];
  onChange: (changes: Partial<Record<ViewKey, string>>) => void;
  onClear: () => void;
}

const pill = (on: boolean) =>
  cx(
    'shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
    on ? 'border-ink bg-ink text-on-ink' : 'border-line bg-surface hover:bg-accent-soft',
  );

/** One cell of the filter bar: a small caption over a borderless input. */
function Segment({
  label,
  className,
  ...input
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label
      className={cx(
        'focus-within:bg-accent-soft block min-w-0 cursor-text px-4 py-2.5 transition-colors',
        className,
      )}
    >
      <span className="text-ink-muted block text-[11px] font-semibold tracking-wider uppercase">
        {label}
      </span>
      <input
        className="placeholder:text-ink-muted/70 mt-0.5 w-full bg-transparent text-sm outline-none"
        {...input}
      />
    </label>
  );
}

export function FilterBar({ params, venues, onChange, onClear }: Props) {
  const [expanded, setExpanded] = useState(false);
  const category = params.get('category') ?? '';
  const chips = activeFilters(params);
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const field = (key: ViewKey) => ({
    value: params.get(key) ?? '',
    onChange: (event: { target: { value: string } }) => onChange({ [key]: event.target.value }),
  });

  return (
    <div className="mb-8 space-y-3">
      <div className="flex items-center gap-3">
        <div
          className="-mx-1 no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1"
          role="group"
          aria-label="Category"
        >
          {['', ...EVENT_CATEGORIES].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => onChange({ category: value })}
              className={pill(category === value)}
            >
              {value ? capitalise(value) : 'All'}
            </button>
          ))}
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="lg:hidden"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
        </Button>
      </div>

      <div className={cx('animate-rise space-y-3 lg:block', expanded ? 'block' : 'hidden')}>
        <div className="border-line bg-surface shadow-soft bg-line grid grid-cols-2 gap-px overflow-hidden rounded-2xl border lg:grid-cols-[1.7fr_1fr_1fr_0.8fr_0.8fr]">
          <Segment
            label="Venue"
            placeholder="Any venue"
            list="venues"
            className="bg-surface col-span-2 lg:col-span-1"
            {...field('venue')}
          />
          <Segment
            label="From date"
            type="date"
            max={to || undefined}
            className="bg-surface"
            {...field('from')}
          />
          <Segment
            label="To date"
            type="date"
            min={from || undefined}
            className="bg-surface"
            {...field('to')}
          />
          <Segment
            label="Min price"
            type="number"
            min="0"
            placeholder="₹ 0"
            className="bg-surface"
            {...field('minPrice')}
          />
          <Segment
            label="Max price"
            type="number"
            min="0"
            placeholder="₹ Any"
            className="bg-surface"
            {...field('maxPrice')}
          />
          <datalist id="venues">
            {venues.map((venue) => (
              <option key={venue} value={venue} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {datePresets().map((preset) => {
              const on = from === preset.from && to === preset.to;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange({ from: preset.from, to: preset.to })}
                  className={cx(
                    'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                    on ? 'bg-accent-soft text-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-5 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                className="peer bg-line checked:bg-ink after:bg-surface relative h-5 w-9 cursor-pointer appearance-none rounded-full transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:transition-transform checked:after:translate-x-4"
                checked={params.get('available') === '1'}
                onChange={(event) => onChange({ available: event.target.checked ? '1' : '' })}
              />
              Hide sold out
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-ink-muted">
                Sort by
              </label>
              <select
                id="sort"
                className="border-line bg-surface h-9 rounded-full border px-3 text-sm font-medium"
                {...field('sort')}
              >
                {SORTS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              aria-label={`Remove filter: ${chip.label}`}
              onClick={() => onChange({ [chip.key]: '' })}
              className="bg-accent-soft hover:bg-line animate-rise inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
            >
              {chip.label}
              <X className="size-3" aria-hidden />
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
