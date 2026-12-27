import { useMotionContext } from '../../context/MotionContext'
import { Burst } from './Burst'

export function ShutterBlind() {
  const { blindRef } = useMotionContext()

  return (
    <div ref={blindRef} className="blind" aria-hidden="true">
      <Burst />
      <i />
    </div>
  )
}
