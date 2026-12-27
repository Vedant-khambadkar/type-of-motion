import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  clamp,
  FILM_DURATION,
  filmProgressAt,
  MAX_PROGRESS,
  smoothstep,
  timeAtProgress,
} from '../config/chapters'
import { useMotionContext } from '../context/MotionContext'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export function useMotionTimeline() {
  const {
    motionRef,
    stageRef,
    meterRef,
    blindRef,
    setCurrentChapter,
    setPlaying,
    isReducedMotion,
  } = useMotionContext()

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const panels = Array.from(stage.querySelectorAll<HTMLElement>('.panel'))
    const meter = meterRef.current
    const blind = blindRef.current
    const motion = motionRef.current

    const clean = new AbortController()
    const { signal } = clean
    const lenis = isReducedMotion
      ? null
      : new Lenis({ lerp: 0.115, autoRaf: false, smoothWheel: true, overscroll: false })

    lenis?.on('scroll', ScrollTrigger.update)

    let entrance: gsap.core.Timeline | undefined
    let story: gsap.core.Timeline | undefined

    const ctx = gsap.context(() => {
      if (isReducedMotion) return

      entrance = gsap.timeline({ defaults: { ease: 'power4.out' } })
      entrance
        .fromTo(
          '.mast .letter',
          { yPercent: (i: number) => (i % 2 ? -114 : 114), scaleY: 0.65 },
          { yPercent: 0, scaleY: 1, duration: 1.07, stagger: 0.038 },
          0.015,
        )
        .fromTo(
          '.mast .line',
          { clipPath: 'inset(42% -5%)' },
          { clipPath: 'inset(-3% -5%)', duration: 1.22, stagger: 0.055 },
          0.02,
        )
        .fromTo('.rotor .burst', { rotation: -135, scale: 0 }, { rotation: 0, scale: 1, duration: 1.42 }, 0.36)
        .from('.hud', { opacity: 0, duration: 0.8 }, 0.08)

      // A single paused timeline is sampled by ScrollTrigger, direct jumps, and playback.
      story = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      story
        .to('.mast', { scale: 4.15, xPercent: 31, yPercent: 56, transformOrigin: '50% 50%', duration: 0.47, ease: 'power2.in' }, 0.03)
        .to('.mast .slot', { yPercent: (i: number) => (i % 2 ? -18 : 9), scaleY: 1.23, stagger: 0.012, duration: 0.31 }, 0.03)
        .to('.rotor', { rotation: 156, duration: 0.5 }, 0)
        .to('.bend', { skewX: 10, scaleY: 1.32, duration: 1 }, 0.5)
        .fromTo('.wheelwrap', { rotation: -90, scale: 0.25 }, { rotation: 0, scale: 1, duration: 0.52, ease: 'power3.out' }, 1.5)
        .fromTo('.turn', { yPercent: 95 }, { yPercent: 0, duration: 0.38, ease: 'power3.out' }, 1.5)
        .fromTo('.it', { yPercent: -122 }, { yPercent: 0, duration: 0.32, ease: 'power3.out' }, 1.57)
        .fromTo('.up', { xPercent: 110 }, { xPercent: 0, duration: 0.34, ease: 'power3.out' }, 1.59)
        .to('.wheel text', { fontWeight: 350, duration: 0.34 }, 2.02)
        .to('.wheel', { rotation: 90, scale: 1.8, duration: 0.5, ease: 'power2.inOut' }, 2.01)
        .fromTo('.portrait', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.42, ease: 'power3.out' }, 2.5)
        .fromTo('.portrait img', { scale: 1.32 }, { scale: 1, duration: 0.48 }, 2.5)
        .fromTo('.voice-type .line', { xPercent: -115 }, { xPercent: 0, duration: 0.38, stagger: 0.045, ease: 'power4.out' }, 2.5)
        .to('.voice-type .line', { xPercent: (i: number) => (i % 2 ? -120 : 135), duration: 0.4, stagger: 0.04, ease: 'power3.in' }, 3.04)
        .to('.portrait', { scale: 1.36, xPercent: -25, duration: 0.42 }, 3.08)
        .fromTo('.echo-css', { rotation: 10, scale: 0.32 }, { rotation: -22, scale: 0.8, duration: 0.95 }, 3.51)
        .fromTo('.reveal', { clipPath: 'inset(46% 0)' }, { clipPath: 'inset(0% 0)', duration: 0.43 }, 4.5)
        .fromTo('.statement .letter', { yPercent: (i: number) => (i % 2 ? 125 : -125), scaleY: 0.4 }, { yPercent: 0, scaleY: 1, ease: 'power4.out', stagger: 0.017, duration: 0.29 }, 5.5)
        .fromTo('.finish-row .burst', { scale: 0, rotation: -140 }, { scale: 1, rotation: 0, duration: 0.39, ease: 'power3.out' }, 5.59)
        .fromTo('.finish-row i', { scale: 0 }, { scale: 1, duration: 0.17, ease: 'back.out(1.4)' }, 5.83)
    }, stageRef)

    let lastChapter = -1
    let clock = 0
    let previousProgress = -1

    function draw(value: number) {
      const p = clamp(value, MAX_PROGRESS)
      const index = Math.round(p)
      if (previousProgress === p) return

      previousProgress = p
      motion.p = p

      if (p > 0.018 && entrance && entrance.progress() < 1) {
        entrance.progress(1)
      }

      if (index !== lastChapter) {
        panels.forEach((node, i) => {
          node.style.visibility = i === index ? 'visible' : 'hidden'
        })
        motion.active = index
        stage!.dataset.chapter = String(index)
        setCurrentChapter(index)
        if (lastChapter !== -1) {
          window.dispatchEvent(new Event('impression'))
        }
        lastChapter = index
      }

      story?.time(p)

      if (meter) {
        meter.style.transform = `scaleX(${p / MAX_PROGRESS})`
      }

      if (blind) {
        const side = p - index
        const dist = Math.abs(side)
        const cut = Math.floor(p)
        // Brief shutter at each half step conceals the change of material.
        const cover = isReducedMotion ? 0 : smoothstep(clamp((dist - 0.318) / 0.177))
        blind.style.visibility = cover > 0 ? 'visible' : 'hidden'

        if (cover > 0) {
          const rest = (1 - cover) * 100
          blind.dataset.cut = String(cut)
          blind.style.clipPath =
            cut === 1
              ? `inset(0 ${side > 0 ? rest : 0}% 0 ${side < 0 ? rest : 0}%)`
              : cut === 2
                ? `inset(${side < 0 ? rest : 0}% 0 ${side > 0 ? rest : 0}% 0)`
                : cut === 4
                  ? `inset(0 ${rest / 2}%)`
                  : `circle(${72 * cover}% at 50% 50%)`
          blind.style.setProperty('--sweep', String(p - cut - 0.5))
          blind.firstElementChild?.setAttribute(
            'style',
            `transform:rotate(${(p - cut) * 240}deg) scale(${0.24 + 0.76 * cover})`,
          )
        }
      }

      motion.invalidate()
    }

    const scrollTrigger = ScrollTrigger.create({
      trigger: '.track',
      start: 'top top',
      end: 'max',
      onUpdate: (self) => {
        if (!motion.auto) draw(self.progress * MAX_PROGRESS)
      },
      onRefresh: (self) => {
        if (!motion.auto) draw(self.progress * MAX_PROGRESS)
      },
    })

    const getMaxScroll = () => document.documentElement.scrollHeight - window.innerHeight

    const stopAutoplay = () => {
      motion.auto = false
      setPlaying(false)
    }

    const jumpToProgress = (p: number) => {
      const y = (getMaxScroll() * p) / MAX_PROGRESS
      if (lenis) {
        lenis.scrollTo(y, { immediate: true, force: true })
      } else {
        window.scrollTo(0, y)
      }
      draw(p)
    }

    motion.seek = (target: number) => {
      stopAutoplay()
      const dest = clamp(target, MAX_PROGRESS)
      if (!lenis) {
        jumpToProgress(dest)
      } else {
        lenis.scrollTo((getMaxScroll() * dest) / MAX_PROGRESS, {
          duration: Math.min(3.05, 0.82 + Math.abs(dest - motion.p) * 0.39),
          force: true,
          easing: smoothstep,
        })
      }
    }

    motion.toggle = () => {
      if (motion.auto) {
        stopAutoplay()
        return
      }
      if (motion.p > MAX_PROGRESS - 0.01) {
        jumpToProgress(0)
      }
      clock = timeAtProgress(motion.p)
      motion.auto = true
      setPlaying(true)
    }

    const tick = (time: number, dt: number) => {
      lenis?.raf(time * 1000)
      if (motion.menu || document.hidden) return

      if (motion.auto) {
        clock += Math.min(dt / 1000, 0.1)
        const p = filmProgressAt(clock)
        jumpToProgress(isReducedMotion ? Math.round(p) : p)
        if (clock >= FILM_DURATION) {
          stopAutoplay()
        }
      }
    }

    const handleMenuChange = () => {
      if (motion.menu) {
        stopAutoplay()
        lenis?.stop()
      } else {
        lenis?.start()
      }
    }

    window.addEventListener('menu-change', handleMenuChange, { signal })
    window.addEventListener('wheel', stopAutoplay, { passive: true, signal })
    window.addEventListener('touchstart', stopAutoplay, { passive: true, signal })

    draw((MAX_PROGRESS * window.scrollY) / Math.max(1, getMaxScroll()))
    gsap.ticker.add(tick)
    motion.ready = true

    return () => {
      stopAutoplay()
      clean.abort()
      gsap.ticker.remove(tick)
      ctx.revert()
      scrollTrigger.kill()
      lenis?.destroy()
    }
  }, [isReducedMotion, motionRef, stageRef, meterRef, blindRef, setCurrentChapter, setPlaying])
}
