import { Burst } from '../ui/Burst'
import { TypeLine } from '../ui/TypeLine'

export function ScalePoster() {
  return (
    <div className="mast artboard">
      <div className="poster-row row-a">
        <TypeLine text="THE" className="the" split />
        <TypeLine text="POWER" className="power" split />
      </div>
      <div className="poster-row row-b">
        <TypeLine text="OF" className="of" split />
        <div className="star-space">
          <div className="rotor">
            <Burst />
          </div>
        </div>
        <TypeLine text="WORDS" className="words" split />
      </div>
    </div>
  )
}
