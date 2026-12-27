import { CHAPTERS, TOTAL_CHAPTERS, padChapter } from '../../config/chapters'
import { useMotionContext } from '../../context/MotionContext'
import { BrandMark } from '../ui/BrandMark'
import { SoundToggle } from './SoundToggle'

export function Hud() {
  const {
    currentChapter,
    isMenuOpen,
    setMenuOpen,
    isPlaying,
    motionRef,
    meterRef,
  } = useMotionContext()

  const isLastChapter = currentChapter === TOTAL_CHAPTERS - 1

  return (
    <>
      <header className="hud top flex items-center justify-between">
        <button
          onClick={() => motionRef.current.seek(0)}
          className="brand flex items-center"
          aria-label="Type in Motion, return to start"
        >
          <BrandMark />
          Type in Motion
        </button>
        <div className="right-tools flex items-center">
          <SoundToggle />
          <button
            className="index-trigger flex items-center"
            aria-expanded={isMenuOpen}
            onClick={() => setMenuOpen(true)}
          >
            Index
            <span className="hamb">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      <footer className="hud bottom flex items-center justify-between">
        <button
          className="chapter-status flex items-center"
          aria-label={`Open index, chapter ${currentChapter + 1} ${CHAPTERS[currentChapter]}`}
          onClick={() => setMenuOpen(true)}
        >
          <span className="counter">
            {padChapter(currentChapter + 1)} <span>/ {padChapter(TOTAL_CHAPTERS)}</span>
          </span>
          <span className="short-line" />
          <span className="chapter-name" key={currentChapter}>
            {CHAPTERS[currentChapter]}
          </span>
        </button>

        <button
          className="scroll-hint flex items-center"
          aria-label={isLastChapter ? 'Back to start' : 'Next chapter'}
          onClick={() => motionRef.current.seek((currentChapter + 1) % TOTAL_CHAPTERS)}
        >
          <span className={isLastChapter ? 'restart' : 'mouse'} aria-hidden="true" />
          {isLastChapter ? 'Back to start' : currentChapter === 0 ? 'Scroll to explore' : 'Next chapter'}
        </button>

        <button
          className="play flex items-center"
          onClick={() => motionRef.current.toggle()}
          aria-pressed={isPlaying}
        >
          <span className={`play-icon ${isPlaying ? 'paused' : ''}`}>
            <i />
          </span>
          {isPlaying ? 'Pause' : isLastChapter ? 'Replay' : 'Autoplay'}
        </button>
      </footer>

      <div className="meter">
        <i ref={meterRef} />
      </div>
    </>
  )
}
