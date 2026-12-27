import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { isCompactDevice } from '../config/chapters'
import { useMotionContext } from '../context/MotionContext'
import { ChromeTorusKnot } from './components/ChromeTorusKnot'
import { EchoExtrusion } from './components/EchoExtrusion'
import { InkPosterPlane, type SharedShaderUniforms } from './components/InkPosterPlane'

const ACTIVE_WEBGL_CHAPTERS = new Set([1, 3, 4, 5])

export function SceneManager() {
  const { invalidate, gl, setDpr } = useThree()
  const { motionRef, disableWebGL, setCanvasReady } = useMotionContext()
  const frameStatsRef = useRef({ seconds: 0, count: 0 })

  const uniforms = useMemo<SharedShaderUniforms>(
    () => ({
      t: { value: 0 },
      progress: { value: 0 },
      focus: { value: 0 },
      aspect: { value: 1 },
      pulse: { value: 0 },
      reveal: { value: 0 },
      pointer: { value: new THREE.Vector2(0.5, 0.5) },
      windowSize: { value: new THREE.Vector2(0.926, 0.752) },
      letters: { value: new THREE.Texture() },
      paper: { value: new THREE.Texture() },
    }),
    [],
  )

  useEffect(() => {
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      disableWebGL()
    }

    const redraw = () => {
      if (!document.hidden && !motionRef.current.menu) {
        invalidate()
      }
    }

    gl.domElement.addEventListener('webglcontextlost', handleContextLost)
    window.addEventListener('menu-change', redraw)
    document.addEventListener('visibilitychange', redraw)

    motionRef.current.invalidate = invalidate
    invalidate()
    setCanvasReady(true)

    return () => {
      gl.domElement.removeEventListener('webglcontextlost', handleContextLost)
      window.removeEventListener('menu-change', redraw)
      document.removeEventListener('visibilitychange', redraw)
      motionRef.current.invalidate = () => {}
      setCanvasReady(false)
    }
  }, [gl, invalidate, motionRef, disableWebGL, setCanvasReady])

  useFrame(({ size: { width, height } }, dt) => {
    const motion = motionRef.current
    const active = motion.active
    if (!ACTIVE_WEBGL_CHAPTERS.has(active)) return

    const step = Math.min(dt, 0.06)
    const ratio = width / height
    const tall = ratio <= 1

    uniforms.t.value += step
    uniforms.progress.value = motion.p - active
    uniforms.pointer.value.set(0.5 + motion.x * 0.5, 0.5 - motion.y * 0.5)
    uniforms.focus.value += ((motion.hold ? 1 : 0) - uniforms.focus.value) * (1 - Math.exp(-step * 8))
    uniforms.aspect.value = ratio
    uniforms.pulse.value = motion.energy
    uniforms.windowSize.value.set(tall ? 0.892 : 0.926, height <= 520 ? 0.69 : tall ? 0.78 : 0.752)

    if (dt < 0.22 && dt > 0 && !motion.menu) {
      const stats = frameStatsRef.current
      stats.seconds += dt
      stats.count++
      if (stats.seconds > 2.2) {
        if (stats.count / stats.seconds < 32 && motion.quality > 0.6) {
          motion.quality = motion.quality > 0.8 ? 0.77 : 0.58
          setDpr(
            Math.min(window.devicePixelRatio, isCompactDevice() ? 1.05 : 1.45, 2160 / width) *
              motion.quality,
          )
        }
        stats.seconds = 0
        stats.count = 0
      }
    }

    if (!document.hidden && !motion.menu) {
      invalidate()
    }
  })

  return (
    <>
      <InkPosterPlane uniforms={uniforms} />
      <EchoExtrusion uniforms={uniforms} />
      <ChromeTorusKnot uniforms={uniforms} />
    </>
  )
}
