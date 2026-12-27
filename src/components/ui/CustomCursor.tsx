import { useMotionContext } from '../../context/MotionContext'

export function CustomCursor() {
  const { cursorRef } = useMotionContext()
  return <div ref={cursorRef} className="cursor" />
}
