/** Decorative bars derived from the reference. It is not a scannable symbology. */
export function Barcode({ value }: { value: string }) {
  let x = 0;
  const bars = [...value.repeat(4)].map((char, index) => {
    const code = char.charCodeAt(0) + index;
    const bar = { x, width: 1 + (code % 3) };
    x += bar.width + 1 + ((code >> 2) % 2);
    return bar;
  });
  return (
    <svg
      viewBox={`0 0 ${x} 40`}
      preserveAspectRatio="none"
      className="text-ink h-12 w-full"
      aria-hidden
    >
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} width={bar.width} height="40" fill="currentColor" />
      ))}
    </svg>
  );
}
