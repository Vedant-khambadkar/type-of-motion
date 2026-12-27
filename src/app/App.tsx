import { ChapterIndexDialog } from '../components/hud/ChapterIndexDialog'
import { Hud } from '../components/hud/Hud'
import { Posters } from '../components/posters/Posters'
import { CustomCursor } from '../components/ui/CustomCursor'
import { GrainOverlay } from '../components/ui/GrainOverlay'
import { ShutterBlind } from '../components/ui/ShutterBlind'
import { MotionProvider, useMotionContext } from '../context/MotionContext'
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation'
import { useMotionTimeline } from '../hooks/useMotionTimeline'
import { usePointerInteraction } from '../hooks/usePointerInteraction'
import { StageCanvas } from '../three/StageCanvas'
import { GraphicsBoundary } from './GraphicsBoundary'

function StageContent() {
  const {
    stageRef,
    isMenuOpen,
    isReducedMotion,
    isWebGLSupported,
    disableWebGL,
    isCanvasReady,
  } = useMotionContext()

  useMotionTimeline()
  usePointerInteraction()
  useKeyboardNavigation()

  const isWebGLActive = isWebGLSupported && isCanvasReady && !isReducedMotion

  return (
    <>
      <div className="track" aria-hidden="true" />
      <div ref={stageRef} className={`stage ${isWebGLActive ? 'gl-active' : ''}`.trim()}>
        <h1 className="sr-only">Type in Motion — The Power of Words</h1>
        <Posters />
        {isWebGLSupported && !isReducedMotion && (
          <GraphicsBoundary onError={disableWebGL}>
            <StageCanvas />
          </GraphicsBoundary>
        )}
        <ShutterBlind />
        <GrainOverlay />
        <Hud />
        {isMenuOpen && <ChapterIndexDialog />}
        <CustomCursor />
      </div>
    </>
  )
}

export default function App({ fontLoaded = false }: { fontLoaded?: boolean }) {
  return (
    <MotionProvider fontLoaded={fontLoaded}>
      <StageContent />
    </MotionProvider>
  )
}
