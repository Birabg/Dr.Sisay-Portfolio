/** Abbreviation tile standing in for an organisation's logo. Decorative: the full name is always next to it. */
export default function Monogram({ short, size = 44 }: { short: string; size?: number }) {
  // Shrink the type for longer abbreviations so they always fit the tile.
  const base = short.length <= 2 ? 20 : short.length <= 3 ? 17 : short.length <= 4 ? 14 : short.length <= 5 ? 12 : 10.5
  const fontSize = Math.round(base * (size / 56) * 10) / 10
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize }}
      className={`grid shrink-0 place-items-center rounded-xl border border-brand-100 bg-brand-50 font-display font-semibold text-brand-600 ${
        short.length > 4 ? 'tracking-normal' : 'tracking-[0.04em]'
      }`}
    >
      {short}
    </span>
  )
}
