"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Menu, X, ChevronDown, User, Building2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

const navLinks = [
  { label: "Quem somos", href: "/" },
  { label: "Procurar vagas", href: "/vagas" },
]

// CORREÇÃO AQUI: Ajustado para bater exatamente com as suas subpastas de rotas reais
const loginLinks = [
  { label: "Área do candidato", href: "/candidato/login", icon: User },
  { label: "Área da empresa", href: "/empresa/login", icon: Building2 },
]

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(href + "/")
}

export function Navbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)

  // Fecha o drawer ao trocar de rota
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mobileOpen])

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-card shadow-sm border-b border-border">
      <nav aria-label="Navegação principal" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex h-14 items-center rounded-md px-2 text-xl font-bold text-[#1E40AF]"
          aria-label="IncluiWork, ir para a página inicial"
        >
          Inclui<span className="text-[#FACC15]">Work</span>
        </Link>

        {/* Navegação desktop */}
        <div className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-14 items-center px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-[#1E40AF]",
                  active && "text-[#1E40AF] border-b-4 border-[#FACC15] rounded-none",
                )}
              >
                {link.label}
              </Link>
            )
          })}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="ml-2 inline-flex h-11 items-center gap-2 rounded-lg border-2 border-[#1E40AF] px-5 text-sm font-bold text-[#1E40AF] transition-colors hover:bg-[#1E40AF] hover:text-white cursor-pointer shadow-xs"
              >
                Entrar
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 mt-1 z-[60]">
              {loginLinks.map((link) => {
                const Icon = link.icon
                return (
                  <DropdownMenuItem key={link.href} asChild className="h-12 cursor-pointer text-base">
                    <Link href={link.href} className="flex items-center gap-2 w-full">
                      <Icon className="size-5 text-[#1E40AF]" aria-hidden="true" />
                      {link.label}
                    </Link>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Botão hambúrguer mobile */}
        <button
          type="button"
          className="flex size-14 items-center justify-center rounded-md text-foreground md:hidden"
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-drawer"
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="size-7" aria-hidden="true" /> : <Menu className="size-7" aria-hidden="true" />}
        </button>
      </nav>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="md:hidden">
          <div
            className="fixed inset-0 top-16 z-40 bg-black/50"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <div
            id="mobile-drawer"
            ref={drawerRef}
            role="dialog"
            aria-label="Menu de navegação"
            className="fixed inset-y-0 right-0 top-16 z-50 flex w-72 flex-col gap-1 overflow-y-auto bg-card p-4 shadow-xl"
          >
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center rounded-md px-4 text-base font-medium text-foreground",
                    active ? "border-l-4 border-[#FACC15] bg-muted text-[#1E40AF]" : "hover:bg-muted",
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
            <div className="my-2 h-px bg-border" aria-hidden="true" />
            <p className="px-4 py-1 text-sm font-semibold text-muted-foreground">Entrar</p>
            {loginLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex min-h-14 items-center gap-3 rounded-md px-4 text-base font-medium text-foreground hover:bg-muted"
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {link.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </header>
  )
}