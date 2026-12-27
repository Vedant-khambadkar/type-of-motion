import { usePressAudio } from '../../hooks/usePressAudio'

const WAVE_HEIGHTS = [7, 13, 19, 8, 15, 10, 5]

export function SoundToggle() {
  const { isSoundOn, toggleSound, isSupported } = usePressAudio()

  if (!isSupported) return null

  return (
    <button
      aria-label="Sound"
      className="sound flex items-center"
      aria-pressed={isSoundOn}
      onClick={toggleSound}
    >
      <span className="wave" aria-hidden="true">
        {WAVE_HEIGHTS.map((height, index) => (
          <i
            key={index}
            style={{ height: `${height}px`, animationDelay: `${-index * 0.1}s` }}
          />
        ))}
      </span>
      <span>Sound {isSoundOn ? 'on' : 'off'}</span>
    </button>
  )
}
