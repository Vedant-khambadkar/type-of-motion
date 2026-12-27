import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { clamp, smoothstep } from '../../config/chapters'
import { useMotionContext } from '../../context/MotionContext'
import { echoFragmentShader, objectVertexShader } from '../shaders'
import { createExtrudedTextGeometry, createFrontEdgeGeometry } from '../utils/geometry'
import type { SharedShaderUniforms } from './InkPosterPlane'

interface EchoExtrusionProps {
  uniforms: SharedShaderUniforms
}

export function EchoExtrusion({ uniforms }: EchoExtrusionProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const { motionRef } = useMotionContext()

  const geometry = useMemo(() => createExtrudedTextGeometry('ECHO'), [])
  const edgeGeometry = useMemo(() => createFrontEdgeGeometry(geometry), [geometry])

  useEffect(() => {
    return () => {
      edgeGeometry.dispose()
      geometry.dispose()
    }
  }, [edgeGeometry, geometry])

  useFrame(({ size: { width, height } }) => {
    const motion = motionRef.current
    const active = motion.active
    const visible = active === 4
    meshRef.current.visible = visible
    if (!visible) return

    const progress = motion.p - active
    const tall = width / height <= 1
    const t = uniforms.t.value
    const scale = Math.min(width / (tall ? 304 : 315), height / (tall ? 350 : 260))
    const emerge = smoothstep(clamp((progress + 0.46) / 0.44))

    const mesh = meshRef.current
    mesh.rotation.set(
      -0.63 + motion.y * 0.19 + progress * 0.23,
      0.4 + motion.x * 0.25 + 0.085 * Math.sin(t * 0.48),
      tall ? 0.94 + progress * 0.29 : 0.47 + progress * 0.37,
      'ZXY',
    )
    mesh.scale.set(
      scale,
      scale,
      scale * (24 + emerge * 102 + Math.sin(t * 1.1) * 5 + motion.x * 12),
    )
    mesh.scale.multiplyScalar(0.45 + 0.55 * emerge + Math.pow(Math.max(progress, 0), 2) * 3)
    mesh.position.set(0, 0, -mesh.scale.z * 0.5).applyQuaternion(mesh.quaternion)
  })

  return (
    <mesh ref={meshRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={objectVertexShader} fragmentShader={echoFragmentShader} />
      <lineSegments geometry={edgeGeometry} frustumCulled={false}>
        <lineBasicMaterial color="#161616" />
      </lineSegments>
    </mesh>
  )
}
