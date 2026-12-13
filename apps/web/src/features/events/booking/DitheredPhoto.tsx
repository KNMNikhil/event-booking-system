import { useEffect, useState } from 'react';
import { cx } from '../../../lib/cx';

const INK = [35, 33, 30];
const PAPER = [243, 240, 230];

/** Redraws a photo in two tones with Floyd–Steinberg dots, as a receipt printer would. */
function dither(image: HTMLImageElement, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const scale = Math.max(width / image.width, height / image.height);
  const drawn = [image.width * scale, image.height * scale] as const;
  context.drawImage(image, (width - drawn[0]) / 2, (height - drawn[1]) / 2, ...drawn);

  const pixels = context.getImageData(0, 0, width, height);
  const grey = new Float32Array(width * height);
  for (let i = 0; i < grey.length; i += 1) {
    const at = i * 4;
    const light =
      0.3 * pixels.data[at]! + 0.59 * pixels.data[at + 1]! + 0.11 * pixels.data[at + 2]!;
    // Lifted a little: dark stage photographs would otherwise print as a black block.
    grey[i] = 255 * (light / 255) ** 0.72;
  }
  for (let i = 0; i < grey.length; i += 1) {
    const value = grey[i]! > 127 ? 255 : 0;
    const error = grey[i]! - value;
    const spread = [
      [i + 1, 7],
      [i + width - 1, 3],
      [i + width, 5],
      [i + width + 1, 1],
    ] as const;
    for (const [next, share] of spread) {
      if (next < grey.length) grey[next]! += (error * share) / 16;
    }
    pixels.data.set([...(value ? PAPER : INK), 255], i * 4);
  }
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

interface Props {
  src: string;
  width: number;
  height: number;
  className?: string;
}

/** The dotted version of a photo; the photo itself, greyed, where it cannot be redrawn. */
export function DitheredPhoto({ src, width, height, className }: Props) {
  const [dots, setDots] = useState<{ src: string; url: string }>();

  useEffect(() => {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const image = new Image();
    image.onload = () => {
      try {
        setDots({ src, url: dither(image, width, height) });
      } catch {
        // A picture from another site cannot be read back; the greyed original stays.
      }
    };
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src, width, height]);

  const ready = dots?.src === src;
  return (
    <img
      src={ready ? dots.url : src}
      alt=""
      draggable={false}
      className={cx('object-cover', !ready && 'contrast-125 grayscale', className)}
    />
  );
}
