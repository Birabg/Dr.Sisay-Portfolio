/** Rounded-square abbreviation tile (organisation or credential). Decorative: the full name is always next to it. */
export default function Monogram({ short, light = false, size = 56 }: { short: string; light?: boolean; size?: number }) {
  // Shrink the type for longer abbreviations so they always fit the tile.
  const base = short.length <= 2 ? 20 : short.length <= 3 ? 17 : short.length <= 4 ? 14 : short.length <= 5 ? 12 : 10.5
  const fontSize = Math.round(base * (size / 56) * 10) / 10 // scales with the tile
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize }}
      className={`grid shrink-0 place-items-center rounded-2xl font-display font-semibold ${short.length > 4 ? 'tracking-normal' : 'tracking-[0.04em]'} ${
        light ? 'bg-white text-brand-600' : 'bg-brand-600 text-white'
      }`}
    >
      {short}
    </span>
  )
}
