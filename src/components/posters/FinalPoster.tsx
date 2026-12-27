import { Burst } from '../ui/Burst'
import { TypeLine } from '../ui/TypeLine'

export function FinalPoster() {
  return (
    <div className="statement artboard">
      <div className="finish-row">
        <TypeLine text="MAKE" split />
        <Burst />
        <TypeLine text="IT" split />
      </div>
      <div className="finish-row">
        <TypeLine text="MATTER" split />
        <i />
      </div>
    </div>
  )
}
