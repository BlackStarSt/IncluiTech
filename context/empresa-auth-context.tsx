"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface EmpresaAuth {
  logado: boolean
  nomeEmpresa: string
  email: string
}

interface EmpresaAuthContextType {
  auth: EmpresaAuth
  login: (nomeEmpresa: string, email: string) => void
  logout: () => void
}

const EmpresaAuthContext = createContext<EmpresaAuthContextType | undefined>(undefined)

export function EmpresaAuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<EmpresaAuth>({
    logado: false,
    nomeEmpresa: "",
    email: "",
  })

  useEffect(() => {
    const stored = localStorage.getItem("incluiwork_empresa_auth")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setAuth(parsed)
      } catch {
        // ignore parse errors
      }
    }
  }, [])

  const login = (nomeEmpresa: string, email: string) => {
    const newAuth = { logado: true, nomeEmpresa, email }
    setAuth(newAuth)
    localStorage.setItem("incluiwork_empresa_auth", JSON.stringify(newAuth))
  }

  const logout = () => {
    const newAuth = { logado: false, nomeEmpresa: "", email: "" }
    setAuth(newAuth)
    localStorage.removeItem("incluiwork_empresa_auth")
  }

  return (
    <EmpresaAuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </EmpresaAuthContext.Provider>
  )
}

export function useEmpresaAuth() {
  const context = useContext(EmpresaAuthContext)
  if (context === undefined) {
    throw new Error("useEmpresaAuth must be used within a EmpresaAuthProvider")
  }
  return context
}
