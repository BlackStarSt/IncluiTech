import { ReactNode } from "react"

interface VoiceGuideBoxProps {
  children: ReactNode
}

export function VoiceGuideBox({ children }: VoiceGuideBoxProps) {
  return (
    <div className="voice-guide-box" role="note" aria-label="Instrução de acessibilidade">
      <p className="text-sm text-foreground leading-relaxed">{children}</p>
    </div>
  )
}
