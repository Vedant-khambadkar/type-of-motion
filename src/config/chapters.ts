export const CHAPTERS = [
  'Scale',
  'Distortion',
  'Movement',
  'Expression',
  'Depth',
  'Revelation',
  'Final statement',
] as const

export const PHRASES = [
  'The power of words',
  'Bend the rules',
  'Turn it up',
  'Find your voice',
  'Echo',
  'Look closer',
  'Make it matter.',
] as const

export const TOTAL_CHAPTERS = CHAPTERS.length
export const MAX_PROGRESS = TOTAL_CHAPTERS - 1
export const FILM_DURATION = 36

export const padChapter = (index: number): string => String(index).padStart(2, '0')

export const clamp = (value: number, max = 1): number => Math.min(max, Math.max(0, value))

export const smoothstep = (x: number): number => x * x * (3 - 2 * x)

export const isLightChapter = (index: number): boolean =>
  index === 1 || index === 2 || index === 4 || index === 5

export const isCompactDevice = (): boolean =>
  window.innerWidth <= 700 || navigator.hardwareConcurrency <= 4

/**
 * Computes timeline progress [0..6] for a given autoplay clock time [0..FILM_DURATION].
 * Each chapter settles before the next transition cut.
 */
export function filmProgressAt(timeSeconds: number): number {
  let progress = 0
  for (let i = 0; i < MAX_PROGRESS; i++) {
    progress += smoothstep(clamp((timeSeconds - 3.05 - i * 5.32) / 3.33))
  }
  return progress
}

/**
 * Inverts `filmProgressAt` via binary search to resume autoplay from any scroll position.
 */
export function timeAtProgress(progress: number): number {
  if (progress <= 0) return 0
  if (progress >= MAX_PROGRESS) return FILM_DURATION
  let low = 0
  let high = FILM_DURATION
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) * 0.5
    if (filmProgressAt(mid) < progress) {
      low = mid
    } else {
      high = mid
    }
  }
  return (low + high) * 0.5
}
