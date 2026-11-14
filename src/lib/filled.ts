// Pure helpers (no Vite/DOM APIs) so they can also be used from vite.config.ts.

/**
 * Is a content value real, publishable text?
 * False for empty values, anything still in [brackets] and example.com addresses.
 * Arrays count as filled when they have at least one item and every item is filled.
 */
export function isFilled(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (Array.isArray(value)) return value.length > 0 && value.every(isFilled)
  if (typeof value !== 'string') return true
  const v = value.trim()
  return v !== '' && !v.includes('[') && !/example\.com/i.test(v)
}
