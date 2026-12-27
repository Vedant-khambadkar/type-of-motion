import * as THREE from 'three'
import { getTextWidth } from '../../utils/typography'

/**
 * Renders two stacked typographic rows into a CanvasTexture for WebGL shader sampling.
 */
export function createPosterPlateTexture(rows: [string, string], size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#fff'
  ctx.font = '700 500px Press'
  ctx.textBaseline = 'alphabetic'

  const gap = size * 0.012
  const rowHeight = (size - gap) / 2

  for (const [index, row] of rows.entries()) {
    ctx.setTransform(
      size / (getTextWidth(row) * 5),
      0,
      0,
      rowHeight / 500,
      0,
      index * (rowHeight + gap),
    )
    ctx.fillText(row, 0, 500)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 2
  return texture
}
