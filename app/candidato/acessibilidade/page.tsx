"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAccessibility } from "@/context/accessibility-context"
import { Eye, Type, Volume2, Check, ArrowRight } from "lucide-react"

export default function CandidatoAcessibilidade() {
  const router = useRouter()
  const { prefs, updatePrefs } = useAccessibility()
  const [selections, setSelections] = useState({
    altoContraste: prefs?.altoContraste ?? false,
    fonteAumentada: prefs?.fonteAumentada ?? false,
    guiaVoz: prefs?.guiaVoz ?? false,
  })

  const toggleOption = (key: keyof typeof selections) => {
    const newSelections = { ...selections, [key]: !selections[key] }
    setSelections(newSelections)
    updatePrefs({ [key]: newSelections[key] })
  }

  const handleContinue = () => {
    localStorage.setItem("incluiwork_acessibilidade", JSON.stringify(selections))
    router.push("/candidato/cadastro")
  }

  const options = [
    {
      key: "altoContraste" as const,
      icon: Eye,
      title: "Ativar Alto Contraste",
      description: "Aumenta o contraste das cores para melhor visualização",
    },
    {
      key: "fonteAumentada" as const,
      icon: Type,
      title: "Aumentar Fonte",
      description: "Aumenta o tamanho do texto em toda a plataforma",
    },
    {
      key: "guiaVoz" as const,
      icon: Volume2,
      title: "Ativar Guia de Voz",
      description: "Exibe caixas de instrução em cada etapa do cadastro",
    },
  ]

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background px-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Barra de progresso com o azul escuro unificado */}
        <div className="w-full">
          <div className="flex justify-between items-center mb-2">
            <p className="text-base font-semibold text-[#1E40AF]" aria-live="polite">
              Passo 1 de 5 — Preferências de acessibilidade
            </p>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-800 border border-border">
            <div className="h-full rounded-full bg-[#1E40AF] transition-all duration-300" style={{ width: "20%" }} />
          </div>
        </div>

        <div className="mt-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Como você prefere usar o IncluiWork?
          </h1>
          <p className="text-base text-muted-foreground mt-3 leading-relaxed mb-8">
            Estas configurações serão mantidas durante toda a sua experiência na plataforma.
          </p>

          <div className="space-y-4">
            {options.map((option) => {
              const Icon = option.icon
              const isSelected = selections[option.key]

              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => toggleOption(option.key)}
                  className={`
                    w-full min-h-[80px] p-5 rounded-lg border-2 text-left transition-all
                    flex items-center gap-4 cursor-pointer select-none
                    ${isSelected
                      ? "border-[#1E40AF] bg-[#1E40AF]/5"
                      : "border-border bg-card hover:border-[#1E40AF]/50"
                    }
                  `}
                  role="checkbox"
                  aria-checked={isSelected}
                >
                  <div className={`
                    w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors
                    ${isSelected ? "bg-[#1E40AF] text-white" : "bg-muted text-muted-foreground"}
                  `}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>

                  <div className="flex-1">
                    <span className="font-bold text-foreground block text-base">{option.title}</span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {option.description}
                    </span>
                  </div>

                  <div className={`
                    w-8 h-8 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors
                    ${isSelected
                      ? "border-[#1E40AF] bg-[#1E40AF] text-white"
                      : "border-border bg-card"
                    }
                  `}>
                    {isSelected && <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={handleContinue}
              className="w-full sm:w-auto min-h-14 px-8 rounded-md bg-[#1E40AF] text-base font-bold text-white hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-2 shadow-xs"
            >
              Próximo passo <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}