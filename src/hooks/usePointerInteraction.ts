import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { useMotionContext } from '../context/MotionContext'

export function usePointerInteraction() {
  const { motionRef, stageRef, cursorRef, isReducedMotion } = useMotionContext()

  useLayoutEffect(() => {
    const stage = stageRef.current
    const cursor = cursorRef.current
    if (!stage) return

    const motion = motionRef.current
    const clean = new AbortController()
    const { signal } = clean

    const aim = { x: 0, y: 0 }
    const pointer = { x: 0, y: 0 }
    const starSpace = stage.querySelector<HTMLElement>('.star-space')
    const portraitImg = stage.querySelector<HTMLElement>('.portrait img')

    const resetPointer = () => {
      if (cursor) cursor.style.opacity = '0'
      aim.x = 0
      aim.y = 0
      motion.hold = false
      motion.invalidate()
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (isReducedMotion || motion.menu) return

      const { clientX: x, clientY: y } = event
      const targetEl = event.target instanceof Element ? event.target : stage
      aim.x = (x / window.innerWidth) * 2 - 1
      aim.y = (y / window.innerHeight) * 2 - 1
      motion.energy = 1

      if (event.pointerType === 'touch' || !cursor) return
      cursor.style.opacity = '1'
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`
      cursor.classList.toggle('over', Boolean(targetEl.closest('button')))
    }

    const tickPointer = () => {
      if (motion.menu || document.hidden || isReducedMotion) return

      if (Math.abs(pointer.x - aim.x) + Math.abs(pointer.y - aim.y) + motion.energy > 0.0005) {
        pointer.x += (aim.x - pointer.x) * 0.11
        pointer.y += (aim.y - pointer.y) * 0.11
        motion.x = pointer.x
        motion.y = pointer.y
        motion.energy *= 0.925

        if (motion.active === 0 && starSpace) {
          starSpace.style.transform = `translate(${pointer.x * 10}px,${pointer.y * 9}px) rotate(${pointer.x * 23}deg)`
        }
        if (motion.active === 3 && portraitImg) {
          portraitImg.style.translate = `${pointer.x * 1.5}% ${pointer.y * 1.5}%`
        }
        motion.invalidate()
      }
    }

    const ctx = gsap.context(() => {
      if (isReducedMotion) return

      for (const element of stage.querySelectorAll<HTMLElement>('.hud button, .mast .slot')) {
        const isType = !element.matches('button')
        const target = isType ? element.firstElementChild : element
        if (!target) continue

        element.addEventListener(
          'pointerenter',
          (event) => {
            if (event.pointerType === 'touch') return
            const bounds = element.getBoundingClientRect()
            const offset = (event.clientX - bounds.left) / bounds.width - 0.5
            gsap.to(target, {
              x: (isType ? 3 : 10) * offset,
              y: isType ? -5 : 2,
              skewX: isType ? offset * 9 : 0,
              duration: 0.24,
              overwrite: 'auto',
            })
          },
          { signal },
        )

        element.addEventListener(
          'pointerleave',
          () => {
            gsap.to(target, {
              x: 0,
              y: 0,
              skewX: 0,
              duration: 0.48,
              ease: 'power3.out',
              overwrite: 'auto',
            })
          },
          { signal },
        )
      }
    }, stageRef)

    window.addEventListener('menu-change', resetPointer, { signal })
    window.addEventListener('pointermove', handlePointerMove, { signal, passive: true })
    window.addEventListener(
      'pointerdown',
      (event) => {
        handlePointerMove(event)
        motion.hold = true
        motion.invalidate()
      },
      { signal },
    )
    window.addEventListener(
      'pointerup',
      () => {
        motion.hold = false
        motion.energy = 1
        motion.invalidate()
      },
      { signal },
    )
    document.addEventListener('pointerleave', resetPointer, { signal })
    gsap.ticker.add(tickPointer)

    return () => {
      clean.abort()
      gsap.ticker.remove(tickPointer)
      ctx.revert()
      resetPointer()
    }
  }, [isReducedMotion, motionRef, stageRef, cursorRef])
}
