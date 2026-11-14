type EyebrowProps = {
  number: string
  label: string
  suffix?: string
  id?: string
  /** Render as the section's h2 (when there is no separate title). */
  asHeading?: boolean
  light?: boolean
  center?: boolean
}

/** "01 ── ABOUT · Optional suffix" */
export function Eyebrow({ number, label, suffix, id, asHeading = false, light = false, center = false }: EyebrowProps) {
  const Tag = asHeading ? 'h2' : 'p'
  return (
    <Tag
      id={id}
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium tracking-[0.12em] uppercase ${
        center ? 'justify-center' : ''
      } ${light ? 'text-brand-100' : 'text-brand-600'}`}
    >
      <span aria-hidden="true" className="font-display text-base font-semibold tracking-normal">
        {number}
      </span>
      <span aria-hidden="true" className="h-[1.5px] w-12 bg-current" />
      <span>
        {label}
        {suffix && (
          <span className={`tracking-normal normal-case ${light ? 'text-[#c9cee0]' : 'text-muted'}`}>
            <span aria-hidden="true"> · </span>
            <span className="sr-only">: </span>
            {suffix}
          </span>
        )}
      </span>
    </Tag>
  )
}

type Props = {
  number: string
  eyebrow: string
  title: string
  id?: string
  light?: boolean
}

export default function SectionHeading({ number, eyebrow, title, id, light = false }: Props) {
  return (
    <div>
      <Eyebrow number={number} label={eyebrow} light={light} />
      <h2
        id={id}
        className={`mt-4 font-display text-3xl leading-tight font-semibold sm:text-4xl ${light ? 'text-white' : 'text-ink'}`}
      >
        {title}
      </h2>
    </div>
  )
}
