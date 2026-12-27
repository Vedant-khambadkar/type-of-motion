import { TypeLine } from '../ui/TypeLine'

export function DepthPoster() {
  return (
    <div className="echo artboard flat">
      <div className="echo-css absolute inset-0" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <TypeLine key={i} text="ECHO" className={`copy copy${i}`} />
        ))}
      </div>
    </div>
  )
}
