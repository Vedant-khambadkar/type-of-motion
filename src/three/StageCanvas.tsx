import { Canvas } from '@react-three/fiber'
import { isCompactDevice } from '../config/chapters'
import { SceneManager } from './SceneManager'

export function StageCanvas() {
  const compact = isCompactDevice()
  const initialDpr = Math.min(window.devicePixelRatio, compact ? 1.05 : 1.45, 2160 / window.innerWidth)

  return (
    <div className="gl" aria-hidden="true">
      <Canvas
        orthographic
        frameloop="demand"
        dpr={initialDpr}
        camera={{ position: [0, 0, 1500], far: 5000, near: 1, zoom: 1 }}
        gl={{ antialias: !compact, alpha: true, powerPreference: 'high-performance' }}
      >
        <SceneManager />
      </Canvas>
    </div>
  )
}
