interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  label: string
}

export function ProgressBar({ currentStep, totalSteps, label }: ProgressBarProps) {
  const percentage = (currentStep / totalSteps) * 100

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">
          Passo {currentStep} de {totalSteps} — {label}
        </span>
        <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>
      </div>
      <div 
        className="progress-bar" 
        role="progressbar" 
        aria-valuenow={currentStep} 
        aria-valuemin={1} 
        aria-valuemax={totalSteps}
        aria-label={`Progresso: ${label}`}
      >
        <div className="progress-bar-fill" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}
