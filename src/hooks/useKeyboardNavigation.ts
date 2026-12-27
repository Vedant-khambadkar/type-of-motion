import { useEffect } from 'react'
import { MAX_PROGRESS } from '../config/chapters'
import { useMotionContext } from '../context/MotionContext'

const NAV_KEYS = new Set([
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'ArrowDown',
  'ArrowUp',
  'ArrowRight',
  'ArrowLeft',
])

export function useKeyboardNavigation() {
  const { motionRef } = useMotionContext()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const motion = motionRef.current
      if (motion.menu || event.ctrlKey || event.altKey || event.metaKey) return

      if (event.key === ' ' && !(event.target as Element | null)?.closest('button')) {
        event.preventDefault()
        motion.toggle()
        return
      }

      if (NAV_KEYS.has(event.key)) {
        event.preventDefault()
        if (event.key === 'Home') {
          motion.seek(0)
        } else if (event.key === 'End') {
          motion.seek(MAX_PROGRESS)
        } else {
          const delta =
            event.key === 'ArrowDown' || event.key === 'ArrowRight' || event.key === 'PageDown'
              ? 1
              : -1
          motion.seek(motion.active + delta)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [motionRef])
}
