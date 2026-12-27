import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { clamp, isCompactDevice, smoothstep } from '../../config/chapters'
import { useMotionContext } from '../../context/MotionContext'
import { chromeFragmentShader, objectVertexShader } from '../shaders'
import type { SharedShaderUniforms } from './InkPosterPlane'

interface ChromeTorusKnotProps {
  uniforms: SharedShaderUniforms
}

export function ChromeTorusKnot({ uniforms }: ChromeTorusKnotProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const { motionRef } = useMotionContext()

  const torusArgs = useMemo<[number, number, number, number, number, number]>(
    () => [1.61, 0.54, isCompactDevice() ? 124 : 220, isCompactDevice() ? 18 : 28, 2, 3],
    [],
  )

  useFrame(({ size: { width, height } }) => {
    const motion = motionRef.current
    const active = motion.active
    const visible = active === 3
    meshRef.current.visible = visible
    if (!visible) return

    const progress = motion.p - active
    const tall = width / height <= 1
    const t = uniforms.t.value
    const scale = Math.min(width, height) * (tall ? 0.06 : 0.058) * smoothstep(clamp((progress + 0.44) * 2.4))

    const knot = meshRef.current
    knot.scale.setScalar(scale)
    knot.rotation.set(0.5 + t * 0.37, 0.6 + motion.x * 0.62, t * 0.23 + motion.y * 0.4 + progress * 1.6)
    knot.position.set(
      width * (tall ? 0.287 : 0.286),
      height * (tall ? 0.025 : -0.223) + Math.sin(t * 0.78) * height * 0.016,
      0,
    )
  })

  return (
    <mesh ref={meshRef} frustumCulled={false}>
      <torusKnotGeometry args={torusArgs} />
      <shaderMaterial
        vertexShader={objectVertexShader}
        fragmentShader={chromeFragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}
