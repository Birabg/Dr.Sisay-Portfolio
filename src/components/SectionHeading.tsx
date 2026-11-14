type Props = {
  eyebrow: string
  title: string
  id?: string
  light?: boolean
}

export default function SectionHeading({ eyebrow, title, id, light = false }: Props) {
  return (
    <div>
      <p
        className={`mb-2 text-sm font-medium uppercase tracking-[0.08em] ${
          light ? 'text-brand-100' : 'text-brand-600'
        }`}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`font-display text-3xl font-semibold leading-tight sm:text-4xl ${
          light ? 'text-white' : 'text-ink'
        }`}
      >
        {title}
      </h2>
    </div>
  )
}
