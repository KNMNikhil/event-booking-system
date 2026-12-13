import { House, LayoutGrid } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { cx } from '../lib/cx';
import { SECTIONS } from '../lib/sections';

const HOME = { category: '', label: 'For you', icon: House };

const ALL = { category: '', label: 'All events', icon: LayoutGrid };
const ADMIN_PATH = '/admin/events';

/**
 * The second row of the header. Changing section keeps the chosen city. In the admin
 * panel it sorts the events being managed, including those filed under "More".
 */
export function SectionTabs({ admin = false }: { admin?: boolean }) {
  const path = admin ? ADMIN_PATH : '/';
  const items = admin
    ? [ALL, ...SECTIONS]
    : [HOME, ...SECTIONS.filter((section) => section.category !== 'other')];
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = params.get('category') ?? '';
  const city = params.get('city');

  return (
    <nav
      aria-label="Sections"
      className="border-line bg-canvas/90 sticky top-0 z-30 border-b backdrop-blur-xl lg:top-[69px]"
    >
      <ul className="no-scrollbar flex gap-1 overflow-x-auto px-1 sm:px-3">
        {items.map(({ category, label, icon: Icon }) => {
          const active = pathname === path && current === category;
          const search = new URLSearchParams();
          if (category) search.set('category', category);
          if (city) search.set('city', city);

          return (
            <li key={label} className="shrink-0">
              <Link
                to={{ pathname: path, search: search.toString() }}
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
        })}
      </ul>
    </nav>
  );
}
