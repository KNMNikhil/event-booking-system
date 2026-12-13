import { cx } from '../../lib/cx';
import { AUTH_PHOTO, CATEGORY_PHOTOS, sized } from '../../lib/photos';
import type { AuthMode } from './useAuthModal';

const STEPS = [
  ['Create your account', 'Just a name, email and password.'],
  ['Pick your seats', 'Plays, gigs, matches and more.'],
  ['Walk in with your ticket', 'Your e-ticket is ready instantly.'],
];

const photo = (src: string, shown: boolean) => (
  <img
    src={sized(src, 1000)}
    alt=""
    className={cx(
      'absolute inset-0 size-full object-cover transition duration-700',
      shown ? 'scale-100 opacity-100' : 'scale-105 opacity-0',
    )}
  />
);

/** The picture side of the sign-in window: a different scene and layout for newcomers. */
export function AuthArt({ mode }: { mode: AuthMode }) {
  const joining = mode === 'register';

  return (
    <aside className="relative hidden overflow-hidden bg-black text-white md:block">
      {photo(AUTH_PHOTO, !joining)}
      {photo(CATEGORY_PHOTOS.concert, joining)}
      <div className="halftone absolute inset-0 mix-blend-overlay" aria-hidden />
      <div
        className="animate-drift absolute -top-1/4 -left-1/3 h-[150%] w-2/3 rotate-12 bg-linear-to-r from-transparent via-white/12 to-transparent blur-2xl"
        aria-hidden
      />
      <div
        className={cx(
          'absolute inset-0',
          joining
            ? 'bg-linear-to-b from-black/90 via-black/40 to-black/90'
            : 'bg-linear-to-t from-black via-black/35 to-black/10',
        )}
      />

      {joining ? (
        <div key="join" className="animate-rise absolute inset-0 flex flex-col justify-between p-8">
          <p className="font-display text-4xl leading-tight">
            From your sofa
            <br />
            to the front row.
          </p>
          <ol className="space-y-2.5">
            {STEPS.map(([title, detail], index) => (
              <li
                key={title}
                className="animate-rise flex items-center gap-4 rounded-2xl border border-white/15 bg-black/45 p-3.5 backdrop-blur"
                style={{ animationDelay: `${150 + index * 110}ms` }}
              >
                <span className="font-display flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-base text-black">
                  {index + 1}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-white/70">{detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div key="return" className="animate-rise absolute inset-x-0 bottom-0 p-8">
          <p className="font-display text-4xl leading-tight">
            The house lights dim.
            <br />
            Your seat is waiting.
          </p>
          <p className="mt-3 text-sm text-white/70">
            Theatre, concerts, conferences, sport and comedy.
          </p>
        </div>
      )}
    </aside>
  );
}
