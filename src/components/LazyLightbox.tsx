import { lazy, Suspense, useState, type ComponentProps } from 'react'
import type LightboxComponent from './Lightbox'

// The viewer's code is only fetched the first time someone opens it (not on first load).
const Lightbox = lazy(() => import('./Lightbox'))

/** Drop-in for <Lightbox>: renders nothing until it is first opened, then stays mounted. */
export default function LazyLightbox(props: ComponentProps<typeof LightboxComponent>) {
  const [used, setUsed] = useState(false)
  if (props.open && !used) setUsed(true)
  if (!used) return null
  return (
    <Suspense fallback={null}>
      <Lightbox {...props} />
    </Suspense>
  )
}
