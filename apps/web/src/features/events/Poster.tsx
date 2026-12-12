import type { EventCategory } from '@ebs/shared';
import { useId } from 'react';
import { cx } from '../../lib/cx';

/** Deep, muted two-tone palettes. No third-party artwork is used anywhere. */
const PALETTES: Record<EventCategory, [string, string, string]> = {
  theatre: ['#2a1526', '#6d3548', '#c9a37a'],
  concert: ['#141b2b', '#3f4c6b', '#b9a7c9'],
  conference: ['#16231f', '#436055', '#c5bfa3'],
  sports: ['#2b2016', '#775a3d', '#d2bfa0'],
  comedy: ['#261a30', '#655172', '#d6b3a6'],
  other: ['#1f1f24', '#55555f', '#c4bfb6'],
};

/** Theatre is the showcase, so its posters also vary in colour from one production to the next. */
const THEATRE_VARIANTS: [string, string, string][] = [
  PALETTES.theatre,
  ['#101f26', '#2f5560', '#c7b58f'],
  ['#2a1410', '#7a3b2e', '#d8b48c'],
  ['#171a30', '#414a74', '#bfae93'],
  ['#1d2318', '#56604a', '#d3c29a'],
];

const hash = (text: string) =>
  [...text].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);

interface Props {
  code: string;
  name: string;
  category: EventCategory;
  imageUrl: string | null;
  className?: string;
}

/** The event's image, or an original abstract poster generated from its code and category. */
export function Poster({ code, name, category, imageUrl, className }: Props) {
  const id = useId();
  if (imageUrl) {
    return <img src={imageUrl} alt="" className={cx('size-full object-cover', className)} />;
  }

  const seed = hash(code);
  const [deep, mid, light] =
    category === 'theatre' ? THEATRE_VARIANTS[seed % THEATRE_VARIANTS.length]! : PALETTES[category];
  const pick = (shift: number, range: number) => (seed >>> shift) % range;

  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      className={cx('size-full', className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2={pick(2, 2)} y2="1">
          <stop offset="0" stopColor={mid} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={light} stopOpacity="0.75" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.14" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}-bg)`} />
      <circle
        cx={60 + pick(4, 180)}
        cy={70 + pick(9, 110)}
        r={120 + pick(13, 60)}
        fill={`url(#${id}-glow)`}
      />
      {category === 'theatre' ? (
        // Curtain folds falling from the flies.
        Array.from({ length: 9 }, (_, fold) => (
          <path
            key={fold}
            d={`M${fold * 36 - 8} 0 q${14 + pick(fold, 14)} 200 0 400 l20 0 q-10 -200 0 -400z`}
            fill="#000"
            opacity={fold % 2 ? 0.16 : 0.07}
          />
        ))
      ) : (
        <g fill="none" stroke={light} strokeOpacity="0.28">
          {Array.from({ length: 7 }, (_, ring) => (
            <circle key={ring} cx={pick(5, 300)} cy={320 - pick(11, 80)} r={30 + ring * 26} />
          ))}
        </g>
      )}
      <rect
        x="18"
        y="18"
        width="264"
        height="364"
        rx="10"
        fill="none"
        stroke={light}
        strokeOpacity="0.35"
      />
      {/* A large initial, like the drop cap on a printed programme. */}
      <text
        x="150"
        y="246"
        textAnchor="middle"
        fontSize="120"
        fill={light}
        fillOpacity="0.55"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {name
          .replace(/^(the|a|an)\s+/i, '')
          .charAt(0)
          .toUpperCase()}
      </text>
      <rect width="300" height="400" filter={`url(#${id}-grain)`} />
    </svg>
  );
}
