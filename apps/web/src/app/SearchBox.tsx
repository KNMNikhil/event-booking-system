import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';

/** The header search. It writes `?name=` on the Discover page, after a short pause in typing. */
export function SearchBox() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const applied = pathname === '/' ? (params.get('name') ?? '') : '';
  const [text, setText] = useState(applied);
  const [lastApplied, setLastApplied] = useState(applied);

  // Follow the URL when it changes from outside, for example "Clear all".
  if (applied !== lastApplied) {
    setLastApplied(applied);
    setText(applied);
  }

  useEffect(() => {
    if (text === applied) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(pathname === '/' ? params : undefined);
      if (text) next.set('name', text);
      else next.delete('name');
      navigate({ pathname: '/', search: next.toString() }, { replace: pathname === '/' });
    }, 300);
    return () => clearTimeout(timer);
  }, [text, applied, pathname, params, navigate]);

  return (
    <label className="border-line bg-canvas focus-within:border-accent mx-auto flex h-10 max-w-md items-center gap-2 rounded-full border px-4">
      <Search className="text-ink-muted size-4" aria-hidden />
      <input
        type="search"
        aria-label="Search events"
        placeholder="Search for plays, concerts, matches…"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="w-full bg-transparent text-sm outline-none"
      />
    </label>
  );
}
