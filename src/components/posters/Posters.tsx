import { CHAPTERS, PHRASES } from '../../config/chapters'
import { useMotionContext } from '../../context/MotionContext'
import { DepthPoster } from './DepthPoster'
import { DistortionPoster } from './DistortionPoster'
import { ExpressionPoster } from './ExpressionPoster'
import { FinalPoster } from './FinalPoster'
import { MovementPoster } from './MovementPoster'
import { RevelationPoster } from './RevelationPoster'
import { ScalePoster } from './ScalePoster'

const POSTER_PANELS = [
  ScalePoster,
  DistortionPoster,
  MovementPoster,
  ExpressionPoster,
  DepthPoster,
  RevelationPoster,
  FinalPoster,
]

export function Posters() {
  const { currentChapter } = useMotionContext()

  return (
    <main className="posters absolute inset-0" aria-label="The power of words">
      {POSTER_PANELS.map((Panel, index) => (
        <section
          key={CHAPTERS[index]}
          className={`panel ch${index}`}
          data-index={index}
          aria-hidden={currentChapter !== index}
          aria-label={CHAPTERS[index]}
        >
          <h2 className="sr-only">{PHRASES[index]}</h2>
          <Panel />
        </section>
      ))}
    </main>
  )
}
