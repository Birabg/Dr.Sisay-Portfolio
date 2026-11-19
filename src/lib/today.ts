import { useSyncExternalStore } from 'react'

/** Build date (__BUILD_DATE__, set in vite.config.ts): the "today" baked into the prerendered HTML. */
export const BUILD_DATE = new Date(__BUILD_DATE__)

const clientToday = new Date()
const subscribe = () => () => {}

/**
 * "Today" for anything date-dependent on the page (durations, years in practice, ©).
 * The server and the hydration pass use the build date, so the prerendered HTML matches;
 * straight after hydration React re-renders with the visitor's real date.
 */
export function useToday() {
  return useSyncExternalStore(subscribe, () => clientToday, () => BUILD_DATE)
}
