/// <reference types="vite/client" />

/** True when public/cv.pdf exists at build time (set in vite.config.ts). */
declare const __CV_AVAILABLE__: boolean

/** ISO date of the build (set in vite.config.ts); the "today" of the prerendered HTML. */
declare const __BUILD_DATE__: string
