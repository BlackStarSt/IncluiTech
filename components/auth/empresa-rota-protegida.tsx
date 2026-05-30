"use client"

import { useEffect, useState, ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { useEmpresaAuth } from "@/context/empresa-auth-context"

export function EmpresaRotaProtegida({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { auth } = useEmpresaAuth()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!auth.logado) {
      navigate("/empresa", { replace: true })
    }
    setIsLoading(false)
  }, [auth.logado, navigate])

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse text-primary font-medium">Carregando...</div>
      </div>
    )
  }

  if (!auth.logado) {
    return null
  }

  return <>{children}</>
}
