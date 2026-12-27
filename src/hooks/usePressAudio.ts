import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionContext } from '../context/MotionContext'

export function usePressAudio() {
  const { motionRef } = useMotionContext()
  const [isSoundOn, setIsSoundOn] = useState(false)
  const audioCtxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!isSoundOn || !audioCtxRef.current) return

    const ac = audioCtxRef.current
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.31), ac.sampleRate)
    const channelData = buffer.getChannelData(0)
    for (let i = 0; i < channelData.length; i++) {
      channelData[i] = (Math.random() * 2 - 1) * Math.exp((-i / channelData.length) * 6)
    }

    const playImpression = () => {
      const source = ac.createBufferSource()
      const filter = ac.createBiquadFilter()
      const gain = ac.createGain()

      source.buffer = buffer
      filter.type = 'lowpass'
      filter.frequency.value = 450 + motionRef.current.active * 134
      filter.frequency.exponentialRampToValueAtTime(90, ac.currentTime + 0.24)
      gain.gain.value = 0.72

      source.connect(filter).connect(gain).connect(ac.destination)
      source.start()
    }

    playImpression()
    window.addEventListener('impression', playImpression)
    return () => window.removeEventListener('impression', playImpression)
  }, [isSoundOn, motionRef])

  useEffect(() => {
    return () => {
      void audioCtxRef.current?.close()
    }
  }, [])

  const toggleSound = useCallback(() => {
    if (!isSoundOn) {
      audioCtxRef.current ??= new AudioContext()
      void audioCtxRef.current.resume()
    }
    setIsSoundOn((prev) => !prev)
  }, [isSoundOn])

  const isSupported = typeof window !== 'undefined' && Boolean(window.AudioContext)

  return { isSoundOn, toggleSound, isSupported }
}
