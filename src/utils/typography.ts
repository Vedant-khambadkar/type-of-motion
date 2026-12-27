import { alphabet } from '../art/press.mjs'

export const LETTER_SPACING = 3.2

export function getTextWidth(text: string): number {
  return (
    Array.from(text).reduce((sum, ch) => sum + (alphabet[ch]?.[0] || 14) + LETTER_SPACING, 0) -
    LETTER_SPACING
  )
}
