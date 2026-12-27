import * as THREE from 'three'
import { alphabet, contour } from '../../art/press.mjs'
import { getTextWidth, LETTER_SPACING } from '../../utils/typography'

/**
 * Builds an ExtrudeGeometry from the Press display font's exact glyph outlines,
 * preserving interior counters as shape holes.
 */
export function createExtrudedTextGeometry(text: string): THREE.ExtrudeGeometry {
  const shapes: THREE.Shape[] = []
  let left = -getTextWidth(text) / 2

  for (const ch of text) {
    const [width, ...loops] = alphabet[ch]
    const shape = new THREE.Shape()

    loops.forEach((loop, index) => {
      const points = contour(loop)
      const path = index ? new THREE.Path() : shape
      path.moveTo(points[0].x + left, 50 - points[0].y)

      for (let j = 1; j < points.length; j++) {
        const vertex = points[j]
        if (vertex.curve) {
          const end = points[++j] ?? points[0]
          path.quadraticCurveTo(vertex.x + left, 50 - vertex.y, end.x + left, 50 - end.y)
        } else {
          path.lineTo(vertex.x + left, 50 - vertex.y)
        }
      }

      path.closePath()
      if (index) shape.holes.push(path)
    })

    shapes.push(shape)
    left += width + LETTER_SPACING
  }

  return new THREE.ExtrudeGeometry(shapes, {
    depth: 1,
    curveSegments: 14,
    bevelEnabled: false,
  })
}

/**
 * Extracts front-facing silhouette edges from an extruded text geometry.
 */
export function createFrontEdgeGeometry(geometry: THREE.ExtrudeGeometry): THREE.BufferGeometry {
  const edges = new THREE.EdgesGeometry(geometry, 28)
  const positions = edges.attributes.position
  const points: number[] = []

  for (let j = 0; j < positions.count; j += 2) {
    if (positions.getZ(j) > 0.99 && positions.getZ(j + 1) > 0.99) {
      for (const k of [j, j + 1]) {
        points.push(positions.getX(k), positions.getY(k), 1.001)
      }
    }
  }

  edges.dispose()
  return new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(points, 3),
  )
}
