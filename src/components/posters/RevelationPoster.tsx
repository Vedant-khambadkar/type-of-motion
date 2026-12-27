import lookImg from '../../art/look.webp'
import { TypeLine } from '../ui/TypeLine'

export function RevelationPoster() {
  return (
    <div className="reveal artboard flat" style={{ backgroundImage: `url(${lookImg})` }}>
      <TypeLine text="LOOK" />
      <TypeLine text="CLOSER" />
    </div>
  )
}
