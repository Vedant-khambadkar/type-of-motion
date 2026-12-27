import { TypeLine } from '../ui/TypeLine'

export function MovementPoster() {
  return (
    <div className="wheelwrap artboard">
      <div className="wheel">
        <TypeLine text="TURN" className="turn" />
        <TypeLine text="IT" className="it" />
        <TypeLine text="UP" className="up" />
        <div className="rings">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={{ inset: `${i * 5.6}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
}
