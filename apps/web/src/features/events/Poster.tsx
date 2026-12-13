import type { EventCategory } from '@ebs/shared';
import { useState } from 'react';
import { cx } from '../../lib/cx';
import { CATEGORY_PHOTOS, sized } from '../../lib/photos';

interface Props {
  name: string;
  category: EventCategory;
  imageUrl: string | null;
  /** Roughly how wide the picture is shown, in device pixels. */
  width?: number;
  className?: string;
  /** Fetch at once, for pictures that are about to slide into view. */
  eager?: boolean;
}

/**
 * The event's photograph, in colour against the black-and-white interface. If it
 * cannot be loaded, the title's initial stands in, so a card is never left broken.
 */
export function Poster({ name, category, imageUrl, width = 600, className, eager }: Props) {
  const src = sized(imageUrl ?? CATEGORY_PHOTOS[category], width);
  const [failed, setFailed] = useState<string | null>(null);
  // Pictures fade in once they arrive instead of popping into place.
  const [loaded, setLoaded] = useState<string | null>(null);

  if (failed === src) {
    return (
      <div
        className={cx(
          'font-display flex size-full items-center justify-center bg-linear-to-br from-neutral-600 to-neutral-950 text-5xl text-white/60',
          className,
        )}
        aria-hidden
      >
        {name
          .replace(/^(the|a|an)\s+/i, '')
          .charAt(0)
          .toUpperCase()}
      </div>
    );
  }

  return (
    <img
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0) setLoaded(src);
      }}
      src={src}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      onLoad={() => setLoaded(src)}
      onError={() => setFailed(src)}
      className={cx(
        'size-full object-cover transition duration-700 group-hover:scale-105',
        loaded === src ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  );
}
