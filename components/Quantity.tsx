'use client';

export default function Quantity({ value, max = 20, onChange, label }: { value: number; max?: number; onChange: (n: number) => void; label: string }) {
  const b = 'w-12 min-h-[50px] transition-colors text-xl hover:bg-mist disabled:text-ink/30';
  return (
    <div role="group" aria-label={label} className="inline-flex items-center overflow-hidden rounded-full border border-ink/25">
      <button type="button" className={b} aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)}>&minus;</button>
      <span className="w-8 text-center tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={b} aria-label="One more" disabled={value >= Math.min(max, 20)} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
