import voiceImg from '../../art/voice.webp'
import { Burst } from '../ui/Burst'
import { TypeLine } from '../ui/TypeLine'

export function ExpressionPoster() {
  return (
    <div className="speak artboard">
      <div className="portrait">
        <img className="w-full h-full object-cover" alt="" src={voiceImg} />
      </div>
      <div className="voice-type">
        <TypeLine text="FIND" />
        <TypeLine text="YOUR" />
        <TypeLine text="VOICE" />
      </div>
      <Burst className="voice-star flat" />
    </div>
  )
}
