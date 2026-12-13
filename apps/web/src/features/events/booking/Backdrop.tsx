/** A quiet, misty valley behind the printer, drawn here so nothing has to be downloaded. */
export function Backdrop() {
  return (
    <svg
      viewBox="0 0 1440 1000"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4f4" />
          <stop offset="0.55" stopColor="#dfe3df" />
          <stop offset="0.75" stopColor="#8b9691" />
        </linearGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d5f62" />
          <stop offset="1" stopColor="#6e7b74" />
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#242426" />
          <stop offset="1" stopColor="#0c0b0c" />
        </linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d1cd" stopOpacity="0" />
          <stop offset="0.6" stopColor="#c9d1cd" stopOpacity="0.4" />
          <stop offset="1" stopColor="#c9d1cd" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="scrub">
          <stop offset="0" stopColor="#6b604a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#6b604a" stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="mist" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="17" />
        </filter>
      </defs>
      <rect width="1440" height="1000" fill="url(#sky)" />
      <g filter="url(#mist)">
        <path d="M300 640C520 520 640 700 760 650S1000 500 1180 540V760H300Z" fill="#a9b4b4" />
        <path d="M-60 440C120 400 250 480 400 580S640 720 780 740V820H-60Z" fill="url(#hill)" />
        <path d="M760 740C940 660 1100 640 1240 540S1430 420 1500 430V820H760Z" fill="url(#hill)" />
        <path d="M-60 700C360 760 760 790 1500 690V820H-60Z" fill="#59645c" />
      </g>
      <rect y="560" width="1440" height="230" fill="url(#haze)" />
      <path
        d="M-20 760C180 740 300 790 470 775S700 745 860 790S1120 735 1460 760V1020H-20Z"
        fill="url(#ground)"
        filter="url(#soft)"
      />
      {/* Scrub catching the last of the light. */}
      <g filter="url(#mist)">
        <ellipse cx="420" cy="850" rx="330" ry="14" fill="url(#scrub)" />
        <ellipse cx="260" cy="905" rx="240" ry="10" fill="url(#scrub)" />
        <ellipse cx="1120" cy="875" rx="280" ry="12" fill="url(#scrub)" />
      </g>
    </svg>
  );
}
