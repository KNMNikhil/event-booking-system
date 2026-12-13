import type { EventCategory } from '@ebs/shared';
import {
  Clapperboard,
  Drama,
  Laugh,
  Music,
  Presentation,
  Sparkles,
  Trophy,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';

export interface Section {
  category: EventCategory;
  label: string;
  tagline: string;
  icon: LucideIcon;
}

/** The sections of the site, in the order the navbar and footer list them. */
export const SECTIONS: Section[] = [
  {
    category: 'movies',
    label: 'Movies',
    tagline: 'Screenings on big screens and under open skies.',
    icon: Clapperboard,
  },
  {
    category: 'theatre',
    label: 'Theatre',
    tagline: 'Plays, black-box premieres and dance theatre.',
    icon: Drama,
  },
  {
    category: 'concert',
    label: 'Concerts',
    tagline: 'From late-night ragas to acoustic sessions.',
    icon: Music,
  },
  { category: 'comedy', label: 'Comedy', tagline: 'Stand-up worth staying out for.', icon: Laugh },
  {
    category: 'sports',
    label: 'Sports',
    tagline: 'Finals, runs and match days.',
    icon: Trophy,
  },
  {
    category: 'dining',
    label: 'Dining',
    tagline: "Supper clubs, chef's tables and food festivals.",
    icon: UtensilsCrossed,
  },
  {
    category: 'conference',
    label: 'Conferences',
    tagline: 'Talks and summits to learn something.',
    icon: Presentation,
  },
  { category: 'other', label: 'More', tagline: 'Everything else worth a ticket.', icon: Sparkles },
];

export const sectionFor = (category: string | null) =>
  SECTIONS.find((section) => section.category === category);
