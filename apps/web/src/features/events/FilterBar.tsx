import { EVENT_CATEGORIES } from '@ebs/shared';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { cx } from '../../lib/cx';
import { capitalise } from '../../lib/format';
import type { FilterKey } from './filters';

interface Props {
  params: URLSearchParams;
  onChange: (key: FilterKey, value: string) => void;
  onClear: () => void;
  active: boolean;
}

export function FilterBar({ params, onChange, onClear, active }: Props) {
  const category = params.get('category') ?? '';
  const field = (key: FilterKey) => ({
    value: params.get(key) ?? '',
    onChange: (event: { target: { value: string } }) => onChange(key, event.target.value),
  });

  return (
    <div className="mb-8 space-y-4">
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
        role="group"
        aria-label="Category"
      >
        {['', ...EVENT_CATEGORIES].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={category === value}
            onClick={() => onChange('category', value)}
            className={cx(
              'shrink-0 rounded-full border px-4 py-2 text-sm transition-colors',
              category === value
                ? 'border-accent bg-accent text-white'
                : 'border-line bg-surface hover:bg-accent-soft',
            )}
          >
            {value ? capitalise(value) : 'All'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]">
        <div className="col-span-2 md:col-span-1">
          <Field label="Venue" placeholder="Any venue" {...field('venue')} />
        </div>
        <Field label="From date" type="date" {...field('from')} />
        <Field label="To date" type="date" {...field('to')} />
        <Field label="Min price" type="number" min="0" placeholder="₹" {...field('minPrice')} />
        <Field label="Max price" type="number" min="0" placeholder="₹" {...field('maxPrice')} />
        {active && (
          <Button variant="ghost" onClick={onClear}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
