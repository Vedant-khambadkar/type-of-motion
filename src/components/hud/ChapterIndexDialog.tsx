import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { CHAPTERS, padChapter } from '../../config/chapters'
import { useMotionContext } from '../../context/MotionContext'
import { BrandMark } from '../ui/BrandMark'
import { Burst } from '../ui/Burst'

export function ChapterIndexDialog() {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const { currentChapter, setMenuOpen, motionRef, isReducedMotion } = useMotionContext()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()
    const ctx = gsap.context(() => {
      if (!isReducedMotion) {
        gsap.from('nav button', {
          yPercent: 99,
          stagger: 0.04,
          duration: 0.57,
          ease: 'power4.out',
        })
      }
    }, dialogRef)

    return () => {
      ctx.revert()
      dialog.close()
    }
  }, [isReducedMotion])

  const handleSelectChapter = (index: number) => {
    setMenuOpen(false)
    motionRef.current.seek(index)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Chapter index"
      onCancel={(event) => {
        event.preventDefault()
        setMenuOpen(false)
      }}
    >
      <div className="index-top flex justify-between items-center">
        <span className="brand flex items-center">
          <BrandMark />
          Type in Motion
        </span>
        <button className="close" onClick={() => setMenuOpen(false)}>
          Close <span>×</span>
        </button>
      </div>
      <nav>
        {CHAPTERS.map((name, index) => (
          <div key={name} className="overflow-hidden">
            <button
              aria-current={currentChapter === index ? 'step' : undefined}
              onClick={() => handleSelectChapter(index)}
            >
              <small>{padChapter(index + 1)}</small>
              <span>{name.toUpperCase()}</span>
              {currentChapter === index && <Burst />}
            </button>
          </div>
        ))}
      </nav>
    </dialog>
  )
}
