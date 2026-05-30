"use client"

import { useEffect, useState, ReactNode } from "react"
import { useNavigate } from "react-router-dom"

interface CandidatoAuth {
  logado: boolean
  email: string
  nome?: string
}

export function CandidatoRotaProtegida({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("incluiwork_candidato_auth")
    if (stored) {
      try {
        const parsed: CandidatoAuth = JSON.parse(stored)
        if (parsed.logado) {
          setIsAuthenticated(true)
        } else {
          navigate("/candidato/login", { replace: true })
        }
      } catch {
        navigate("/candidato/login", { replace: true })
      }
    } else {
      navigate("/candidato/login", { replace: true })
    }
    setIsLoading(false)
  }, [navigate])

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse text-primary font-medium">Carregando...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}
