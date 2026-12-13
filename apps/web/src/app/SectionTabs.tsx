import { House } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { cx } from '../lib/cx';
import { SECTIONS } from '../lib/sections';

const HOME = { category: '', label: 'For you', icon: House };

/** The second row of the navbar. Changing section keeps the chosen city. */
export function SectionTabs() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = params.get('category') ?? '';
  const city = params.get('city');

  return (
    <nav aria-label="Sections" className="border-line/60 border-t">
      <ul className="no-scrollbar flex gap-1 overflow-x-auto px-1 sm:px-3">
        {[HOME, ...SECTIONS.filter((section) => section.category !== 'other')].map(
          ({ category, label, icon: Icon }) => {
            const active = pathname === '/' && current === category;
            const search = new URLSearchParams();
            if (category) search.set('category', category);
            if (city) search.set('city', city);

            return (
              <li key={label} className="shrink-0">
                <Link
                  to={{ pathname: '/', search: search.toString() }}
                  onClick={() => {
                    // Start the new section from its top at once; it fades in there.
                    if (window.scrollY > 0) window.scrollTo(0, 0);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'group relative flex items-center gap-2 px-3 py-3 text-sm font-medium transition-colors',
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  <Icon
                    className="size-4 transition-transform group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                  {label}
                  <span
                    className={cx(
                      'bg-ink absolute inset-x-2 bottom-0 h-0.5 origin-center rounded-full transition-transform duration-300',
                      active ? 'scale-x-100' : 'scale-x-0',
                    )}
                    aria-hidden
                  />
                </Link>
              </li>
            );
          },
        )}
      </ul>
    </nav>
  );
}
