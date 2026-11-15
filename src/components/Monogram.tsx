/** Abbreviation tile standing in for an organisation's logo. Decorative: the full name is always next to it. */
const TONES = {
  soft: 'border-brand-100 bg-brand-50 text-brand-600',
  solid: 'border-brand-600 bg-brand-600 text-white',
  outline: 'border-[#DCE1F0] bg-white text-brand-600',
}

export default function Monogram({ short, size = 44, tone = 'soft' }: { short: string; size?: number; tone?: keyof typeof TONES }) {
  // Shrink the type for longer abbreviations so they always fit the tile.
  const base = short.length <= 2 ? 20 : short.length <= 3 ? 17 : short.length <= 4 ? 14 : short.length <= 5 ? 12 : 10.5
  const fontSize = Math.round(base * (size / 56) * 10) / 10
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize }}
      className={`grid shrink-0 place-items-center rounded-xl border font-display font-semibold transition-colors duration-300 ${TONES[tone]} ${
        short.length > 4 ? 'tracking-normal' : 'tracking-[0.04em]'
      }`}
    >
      {short}
    </span>
  )
}
