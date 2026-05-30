"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { signOut } from "firebase/auth"
import { collection, onSnapshot, query } from "firebase/firestore"
import { Plus, Users, LogOut, Briefcase, Calendar, FolderSearch } from "lucide-react"

export default function EmpresaPainel() {
  const router = useRouter()
  const [contagens, setContagens] = useState({ vagas: 0, candidatos: 0, entrevistas: 0 })

  const handleLogout = async () => {
    await signOut(auth)
    router.replace("/empresa")
  }

  // 🔄 SINCRONIZAÇÃO EM TEMPO REAL: Conta documentos nas coleções
  useEffect(() => {
    const colecoes = ["vagas", "candidatos", "entrevistas"]
    const unsubscribes = colecoes.map((col) => 
      onSnapshot(collection(db, col), (snapshot) => {
        setContagens(prev => ({ ...prev, [col]: snapshot.size }))
      })
    )
    return () => unsubscribes.forEach(unsub => unsub())
  }, [])

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background px-6 py-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Cabeçalho do Painel */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Bem-vinda, Empresa
          </h1>
          <button
            onClick={handleLogout}
            className="min-h-[44px] px-4 flex items-center gap-2 text-muted-foreground hover:text-destructive font-semibold transition-colors cursor-pointer bg-transparent border-0"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>

        {/* Ações Principais */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Link href="/empresa/nova-vaga" className="bg-card border-2 border-border rounded-xl p-6 flex items-center gap-6 hover:border-[#1E40AF]/40 transition-all group cursor-pointer">
            <div className="w-12 h-12 bg-[#1E40AF]/10 rounded-lg flex items-center justify-center group-hover:bg-[#1E40AF]/20 shrink-0">
              <Plus className="w-7 h-7 text-[#1E40AF]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground group-hover:text-[#1E40AF]">Criar nova vaga</h2>
              <p className="text-sm text-muted-foreground font-medium mt-1">Publique uma oportunidade inclusiva.</p>
            </div>
          </Link>

          <Link href="/empresa/triagem" className="bg-card border-2 border-border rounded-xl p-6 flex items-center gap-6 hover:border-[#1E40AF]/40 transition-all group cursor-pointer">
            <div className="w-12 h-12 bg-[#1E40AF]/10 rounded-lg flex items-center justify-center group-hover:bg-[#1E40AF]/20 shrink-0">
              <Users className="w-7 h-7 text-[#1E40AF]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground group-hover:text-[#1E40AF]">Gerenciar triagem</h2>
              <p className="text-sm text-muted-foreground font-medium mt-1">Acompanhe o fluxo Kanban.</p>
            </div>
          </Link>
        </div>

        {/* Resumo Dinâmico */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <FolderSearch className="size-5 text-[#1E40AF]" /> Resumo do Roteamento
          </h2>
          
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { label: "Vagas ativas", count: contagens.vagas, icon: Briefcase, href: "/empresa/vagas-ativas" },
              { label: "Em triagem", count: contagens.candidatos, icon: Users, href: "/empresa/triagem" },
              { label: "Entrevistas", count: contagens.entrevistas, icon: Calendar, href: "/empresa/entrevistas" }
            ].map((item) => (
              <Link key={item.label} href={item.href} className="bg-card border-2 border-border rounded-xl p-6 hover:border-[#1E40AF]/40 transition-all group block">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-3xl font-extrabold text-[#1E40AF]">{item.count}</p>
                  <item.icon className="size-5 text-muted-foreground group-hover:text-[#1E40AF]" />
                </div>
                <p className="text-sm font-bold text-foreground group-hover:underline">{item.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}