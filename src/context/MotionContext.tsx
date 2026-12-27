import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react'

export interface MotionState {
  p: number
  active: number
  auto: boolean
  menu: boolean
  reduced: boolean
  font: boolean
  x: number
  y: number
  energy: number
  hold: boolean
  ready: boolean
  quality: number
  seek: (index: number) => void
  toggle: () => void
  invalidate: () => void
}

interface MotionContextValue {
  motionRef: MutableRefObject<MotionState>
  stageRef: MutableRefObject<HTMLDivElement | null>
  meterRef: MutableRefObject<HTMLElement | null>
  cursorRef: MutableRefObject<HTMLDivElement | null>
  blindRef: MutableRefObject<HTMLDivElement | null>
  currentChapter: number
  setCurrentChapter: (chapter: number) => void
  isMenuOpen: boolean
  setMenuOpen: (open: boolean) => void
  isPlaying: boolean
  setPlaying: (playing: boolean) => void
  isReducedMotion: boolean
  isWebGLSupported: boolean
  disableWebGL: () => void
  isCanvasReady: boolean
  setCanvasReady: (ready: boolean) => void
}

const MotionContext = createContext<MotionContextValue | null>(null)

const reducedMotionQuery =
  typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

function checkWebGL2Support(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

export function MotionProvider({
  children,
  fontLoaded,
}: {
  children: ReactNode
  fontLoaded: boolean
}) {
  const [currentChapter, setCurrentChapter] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isPlaying, setPlaying] = useState(false)
  const [isReducedMotion, setIsReducedMotion] = useState(
    () => reducedMotionQuery?.matches ?? false,
  )
  const [isWebGLSupported, setIsWebGLSupported] = useState(checkWebGL2Support)
  const [isCanvasReady, setCanvasReady] = useState(false)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const meterRef = useRef<HTMLElement | null>(null)
  const cursorRef = useRef<HTMLDivElement | null>(null)
  const blindRef = useRef<HTMLDivElement | null>(null)

  const motionRef = useRef<MotionState>({
    p: 0,
    active: 0,
    auto: false,
    menu: false,
    reduced: reducedMotionQuery?.matches ?? false,
    font: fontLoaded,
    x: 0,
    y: 0,
    energy: 0,
    hold: false,
    ready: false,
    quality: 1,
    seek: () => {},
    toggle: () => {},
    invalidate: () => {},
  })

  useEffect(() => {
    motionRef.current.font = fontLoaded
  }, [fontLoaded])

  useEffect(() => {
    motionRef.current.reduced = isReducedMotion
  }, [isReducedMotion])

  useEffect(() => {
    if (!reducedMotionQuery) return
    const handleChange = () => setIsReducedMotion(reducedMotionQuery.matches)
    reducedMotionQuery.addEventListener('change', handleChange)
    return () => reducedMotionQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (window.location.search.includes('inspect')) {
      Object.assign(window, { poster: motionRef.current })
    }
  }, [])

  const setMenuOpen = useCallback((open: boolean) => {
    motionRef.current.menu = open
    setIsMenuOpen(open)
    window.dispatchEvent(new Event('menu-change'))
  }, [])

  const disableWebGL = useCallback(() => {
    setIsWebGLSupported(false)
  }, [])

  const value = useMemo<MotionContextValue>(
    () => ({
      motionRef,
      stageRef,
      meterRef,
      cursorRef,
      blindRef,
      currentChapter,
      setCurrentChapter,
      isMenuOpen,
      setMenuOpen,
      isPlaying,
      setPlaying,
      isReducedMotion,
      isWebGLSupported,
      disableWebGL,
      isCanvasReady,
      setCanvasReady,
    }),
    [
      currentChapter,
      isMenuOpen,
      setMenuOpen,
      isPlaying,
      isReducedMotion,
      isWebGLSupported,
      disableWebGL,
      isCanvasReady,
    ],
  )

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}

export function useMotionContext(): MotionContextValue {
  const ctx = useContext(MotionContext)
  if (!ctx) {
    throw new Error('useMotionContext must be used within a MotionProvider')
  }
  return ctx
}
