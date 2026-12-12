import { EVENT_CATEGORIES, type EventCategory } from '@ebs/shared';
import { capitalise } from '../../lib/format';
import { CATEGORY_PHOTOS, sized } from '../../lib/photos';

// Theatre is the showcase, so it comes first.
const ORDER: EventCategory[] = [
  'theatre',
  ...EVENT_CATEGORIES.filter((category) => category !== 'theatre'),
];

export function CategoryTiles({ onPick }: { onPick: (category: EventCategory) => void }) {
  return (
    <section aria-label="Browse by category" className="mb-12">
      <h2 className="mb-4 text-2xl">Browse by category</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ORDER.map((category) => (
          <li key={category}>
            <button
              type="button"
              aria-label={`Browse ${capitalise(category)}`}
              onClick={() => onPick(category)}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-black sm:aspect-square"
            >
              <img
                src={sized(CATEGORY_PHOTOS[category], 400)}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover grayscale transition duration-700 group-hover:scale-110 group-hover:grayscale-0"
              />
              <span className="absolute inset-0 bg-linear-to-t from-black/85 to-transparent" />
              <span className="font-display absolute bottom-3 left-4 text-lg text-white">
                {capitalise(category)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
