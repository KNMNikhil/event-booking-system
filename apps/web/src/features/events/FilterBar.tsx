import { EVENT_CATEGORIES } from '@ebs/shared';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { Field, SelectField } from '../../components/ui/Field';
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
    'shrink-0 rounded-full border px-4 py-2 text-sm transition-colors',
    on ? 'border-ink bg-ink text-on-ink' : 'border-line bg-surface hover:bg-accent-soft',
  );

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset className="min-w-0 space-y-3">
    <legend className="mb-3 text-xs font-semibold tracking-[0.15em] uppercase">{title}</legend>
    {children}
  </fieldset>
);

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
    <div className="mb-8 space-y-4">
      <div className="flex items-center gap-3">
        <div
          className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1"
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
          className="md:hidden"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
        </Button>
      </div>

      <div
        className={cx(
          'border-line bg-surface gap-6 rounded-2xl border p-5 md:grid md:grid-cols-2 xl:grid-cols-[1.1fr_1.4fr_1fr_1fr]',
          expanded ? 'grid' : 'hidden',
        )}
      >
        <Group title="Where">
          <Field label="Venue" placeholder="Any venue" list="venues" {...field('venue')} />
          <datalist id="venues">
            {venues.map((venue) => (
              <option key={venue} value={venue} />
            ))}
          </datalist>
        </Group>
        <Group title="When">
          <div className="grid grid-cols-2 gap-3">
            <Field label="From date" type="date" max={to || undefined} {...field('from')} />
            <Field label="To date" type="date" min={from || undefined} {...field('to')} />
          </div>
          <div className="flex flex-wrap gap-2">
            {datePresets().map((preset) => (
              <button
                key={preset.label}
                type="button"
                aria-pressed={from === preset.from && to === preset.to}
                onClick={() => onChange({ from: preset.from, to: preset.to })}
                className={cx(
                  pill(from === preset.from && to === preset.to),
                  'px-3! py-1! text-xs!',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </Group>
        <Group title="Price (₹)">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min price" type="number" min="0" placeholder="0" {...field('minPrice')} />
            <Field
              label="Max price"
              type="number"
              min="0"
              placeholder="Any"
              {...field('maxPrice')}
            />
          </div>
        </Group>
        <Group title="Show">
          <SelectField label="Sort by" {...field('sort')}>
            {SORTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-ink size-4"
              checked={params.get('available') === '1'}
              onChange={(event) => onChange({ available: event.target.checked ? '1' : '' })}
            />
            Hide sold out
          </label>
        </Group>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              aria-label={`Remove filter: ${chip.label}`}
              onClick={() => onChange({ [chip.key]: '' })}
              className="bg-accent-soft hover:bg-line inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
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
