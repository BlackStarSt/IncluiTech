"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface A11yPrefs {
  altoContraste: boolean
  fonteAumentada: boolean
  guiaVoz: boolean
}

interface AccessibilityContextType {
  prefs: A11yPrefs
  updatePrefs: (newPrefs: Partial<A11yPrefs>) => void
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPrefs>({
    altoContraste: false,
    fonteAumentada: false,
    guiaVoz: false,
  })

  useEffect(() => {
    const stored = localStorage.getItem("incluiwork_a11y_prefs")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setPrefs(parsed)
        applyPrefs(parsed)
      } catch {
        // ignore parse errors
      }
    }
  }, [])

  const applyPrefs = (newPrefs: A11yPrefs) => {
    const html = document.documentElement
    
    if (newPrefs.altoContraste) {
      html.classList.add("high-contrast")
    } else {
      html.classList.remove("high-contrast")
    }
    
    if (newPrefs.fonteAumentada) {
      html.classList.add("font-increased")
    } else {
      html.classList.remove("font-increased")
    }
  }

  const updatePrefs = (newPrefs: Partial<A11yPrefs>) => {
    const updated = { ...prefs, ...newPrefs }
    setPrefs(updated)
    localStorage.setItem("incluiwork_a11y_prefs", JSON.stringify(updated))
    applyPrefs(updated)
  }

  return (
    <AccessibilityContext.Provider value={{ prefs, updatePrefs }}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext)
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider")
  }
  return context
}
