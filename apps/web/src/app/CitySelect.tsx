import { ChevronDown, MapPin } from 'lucide-react';

interface Props {
  cities: string[];
  chosen: string;
  onChoose: (city: string) => void;
  caption?: string;
}

/** The city choice as it appears in both headers. */
export function CitySelect({ cities, chosen, onChoose, caption = 'Your city' }: Props) {
  return (
    <div className="hover:bg-accent-soft focus-within:bg-accent-soft relative flex items-center gap-2 rounded-xl py-1 pr-6 pl-1 transition-colors sm:pr-7 sm:pl-2">
      <MapPin className="size-5 shrink-0" aria-hidden />
      <div className="leading-tight whitespace-nowrap">
        <span className="text-ink-muted block text-[11px] uppercase">{caption}</span>
        <span className="block text-sm font-semibold">{chosen || 'All cities'}</span>
      </div>
      <ChevronDown className="text-ink-muted absolute right-1 size-4 sm:right-2" aria-hidden />
      {/* The native list, stretched invisibly over the label: familiar on every device. */}
      <select
        aria-label="City"
        value={chosen}
        onChange={(event) => onChoose(event.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        <option value="">All cities</option>
        {cities.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
    </div>
  );
}
