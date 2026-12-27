import { alphabet } from '../../art/press.mjs'
import { getTextWidth, LETTER_SPACING } from '../../utils/typography'

interface TypeLineProps {
  text: string
  className?: string
  split?: boolean
}

/**
 * Renders a 100-unit em typographic line that stretches cleanly inside its container.
 * When `split` is enabled, each glyph is wrapped in its own `.slot` and `.letter` for GSAP stagger animations.
 */
export function TypeLine({ text, className = '', split = false }: TypeLineProps) {
  const letters = Array.from(text)

  return (
    <div aria-hidden="true" className={`line ${className}`.trim()}>
      {split ? (
        letters.map((ch, i) => {
          const advance = alphabet[ch][0] + (i < letters.length - 1 ? LETTER_SPACING : 0)
          return (
            <span className="slot" key={i} style={{ flexGrow: advance }}>
              <span className="letter">
                <svg viewBox={`0 0 ${advance} 100`} preserveAspectRatio="none">
                  <text y="100">{ch}</text>
                </svg>
              </span>
            </span>
          )
        })
      ) : (
        <svg viewBox={`0 0 ${getTextWidth(text)} 100`} preserveAspectRatio="none">
          <text y="100">{text}</text>
        </svg>
      )}
    </div>
  )
}
