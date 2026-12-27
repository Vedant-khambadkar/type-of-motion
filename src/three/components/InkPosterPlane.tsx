import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import lookTextureUrl from '../../art/look.webp'
import { isCompactDevice } from '../../config/chapters'
import { useMotionContext } from '../../context/MotionContext'
import { inkFragmentShader, screenVertexShader } from '../shaders'
import { createPosterPlateTexture } from '../utils/textures'

export interface SharedShaderUniforms {
  [uniform: string]: THREE.IUniform<unknown>
  t: THREE.IUniform<number>
  progress: THREE.IUniform<number>
  focus: THREE.IUniform<number>
  aspect: THREE.IUniform<number>
  pulse: THREE.IUniform<number>
  reveal: THREE.IUniform<number>
  pointer: THREE.IUniform<THREE.Vector2>
  windowSize: THREE.IUniform<THREE.Vector2>
  letters: THREE.IUniform<THREE.Texture>
  paper: THREE.IUniform<THREE.Texture>
}

interface InkPosterPlaneProps {
  uniforms: SharedShaderUniforms
}

export function InkPosterPlane({ uniforms }: InkPosterPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const { motionRef } = useMotionContext()
  const photoTexture = useTexture(lookTextureUrl)

  const [distortTexture, revealTexture] = useMemo(() => {
    const size = isCompactDevice() ? 1024 : 2048
    return [
      createPosterPlateTexture(['BEND', 'THE RULES'], size),
      createPosterPlateTexture(['LOOK', 'CLOSER'], size),
    ]
  }, [])

  useEffect(() => {
    uniforms.paper.value = photoTexture
    uniforms.letters.value = distortTexture
  }, [uniforms, photoTexture, distortTexture])

  useEffect(() => {
    return () => {
      distortTexture.dispose()
      revealTexture.dispose()
    }
  }, [distortTexture, revealTexture])

  useFrame(() => {
    const active = motionRef.current.active
    const visible = active === 1 || active === 5
    meshRef.current.visible = visible
    if (!visible) return

    uniforms.letters.value = active === 1 ? distortTexture : revealTexture
    uniforms.reveal.value = active === 5 ? 1 : 0
  })

  return (
    <mesh ref={meshRef} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        depthTest={false}
        vertexShader={screenVertexShader}
        fragmentShader={inkFragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}
