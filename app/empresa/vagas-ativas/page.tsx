"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { db } from "@/lib/firebase" // Conexão com o seu Firestore
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore"
import { ArrowLeft, Plus, MapPin, Briefcase, Clock, Eye, Edit2, Trash2, Check } from "lucide-react"
import Link from "next/link"

interface Vaga {
  id: string
  cargo: string
  localizacao: string
  modalidade: string
  candidatosCount?: number
}

export default function VagasAtivasPage() {
  const router = useRouter()
  const [vagas, setVagas] = useState<Vaga[]>([])
  const [loading, setLoading] = useState(true)
  const [editando, setEditando] = useState<Vaga | null>(null)

  // 🔄 CONEXÃO EM TEMPO REAL: Monitora a coleção "vagas" no Firestore
  useEffect(() => {
    const colRef = collection(db, "vagas")
    
    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const lista: Vaga[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        cargo: doc.data().cargo || "",
        localizacao: doc.data().area || "Não informada", // Usando o campo 'area' ou localização se tiver
        modalidade: doc.data().modalidade || "Remoto",
        candidatosCount: doc.data().candidatosCount || 0,
      }))
      
      setVagas(lista)
      setLoading(false)
    }, (error) => {
      console.error("Erro ao carregar vagas do Firestore:", error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // 🗑️ OPERAÇÃO DE EXCLUSÃO: Remove o documento da vaga no Firebase
  const handleDeletarVaga = async (id: string) => {
    if (confirm("Tem certeza que deseja encerrar e excluir esta vaga permanentemente da nuvem?")) {
      try {
        await deleteDoc(doc(db, "vagas", id))
      } catch (error) {
        alert("Erro ao excluir a vaga. Tente novamente.")
        console.error(error)
      }
    }
  }

  // 💾 OPERAÇÃO DE EDIÇÃO: Salva as alterações da vaga direto no banco
  const handleSalvarEdicao = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return

    try {
      const docRef = doc(db, "vagas", editando.id)
      await updateDoc(docRef, {
        cargo: editando.cargo,
        modalidade: editando.modalidade
      })
      setEditando(null)
    } catch (error) {
      alert("Erro ao salvar as alterações da vaga.")
      console.error(error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-background">
        <p className="text-sm font-bold text-muted-foreground animate-pulse">Sincronizando vagas com o Firebase...</p>
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 pb-32">
      <div className="mb-8">
        <button
          type="button"
          onClick={() => router.push("/empresa/painel")}
          className="text-sm font-semibold text-[#1E40AF] hover:underline flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0"
        >
          <ArrowLeft className="size-4" /> Voltar para o painel
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Vagas Ativas</h1>
          <p className="text-base text-muted-foreground font-medium mt-0.5">Gerencie, edite ou encerre posições publicadas no Firestore.</p>
        </div>
        
        <Link
          href="/empresa/nova-vaga"
          className="w-full sm:w-auto min-h-11 px-5 rounded-md bg-[#1E40AF] text-sm font-bold text-white hover:opacity-90 cursor-pointer flex items-center justify-center gap-2 shadow-xs transition-opacity"
        >
          <Plus className="size-4" /> Publicar nova vaga
        </Link>
      </div>

      <div className="space-y-4">
        {vagas.map((vaga) => (
          <article key={vaga.id} className="p-6 bg-card border-2 border-border rounded-xl shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-foreground">{vaga.cargo}</h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
                <span className="flex items-center gap-1"><MapPin className="size-4" /> {vaga.localizacao}</span>
                <span className="flex items-center gap-1"><Briefcase className="size-4" /> {vaga.modalidade}</span>
                <span className="flex items-center gap-1"><Clock className="size-4" /> {vaga.candidatosCount} inscritos</span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                onClick={() => router.push(`/empresa/triagem?vaga=${vaga.cargo}`)}
                className="min-h-11 px-4 border-2 border-input bg-card text-sm font-bold text-foreground hover:bg-muted rounded-md cursor-pointer flex items-center justify-center gap-2"
                title="Ver candidatos no funil de triagem"
              >
                <Eye className="size-4" /> <span className="hidden md:inline">Inscritos</span>
              </button>
              
              <button
                onClick={() => setEditando(vaga)}
                className="min-h-11 px-3.5 border-2 border-input text-muted-foreground hover:text-foreground bg-card rounded-md cursor-pointer flex items-center justify-center"
                title="Editar título ou escopo"
              >
                <Edit2 className="size-4" />
              </button>

              <button
                onClick={() => handleDeletarVaga(vaga.id)}
                className="min-h-11 px-3.5 border-2 border-destructive/20 text-destructive hover:bg-destructive/5 bg-card rounded-md cursor-pointer flex items-center justify-center"
                title="Excluir do banco"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </article>
        ))}

        {vagas.length === 0 && (
          <div className="p-12 border-2 border-dashed border-border rounded-xl text-center bg-card">
            <p className="text-sm font-medium text-muted-foreground">Nenhuma vaga encontrada no Firestore. Crie uma nova!</p>
          </div>
        )}
      </div>

      {/* MODAL DE EDIÇÃO DE VAGA */}
      {editando && (
        <>
          <div className="fixed inset-0 bg-black/40 z-50" onClick={() => setEditando(null)} />
          <form onSubmit={handleSalvarEdicao} className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-card border-2 border-border rounded-xl p-6 z-50 w-full max-w-md shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-foreground">Editar Vaga</h3>
            
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Título do Cargo</label>
              <input
                type="text"
                value={editando.cargo}
                onChange={e => setEditando({...editando, cargo: e.target.value})}
                className="w-full min-h-11 px-3 rounded-md border-2 border-input bg-background text-sm font-semibold text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Modalidade</label>
              <select
                value={editando.modalidade}
                onChange={e => setEditando({...editando, modalidade: e.target.value})}
                className="w-full min-h-11 px-3 rounded-md border-2 border-input bg-background text-sm font-semibold text-foreground focus:outline-hidden focus:border-[#1E40AF]"
              >
                <option value="presencial">Presencial</option>
                <option value="remoto">Remoto</option>
                <option value="hibrido">Híbrido</option>
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEditando(null)} className="flex-1 min-h-12 border-2 border-input text-sm font-bold text-foreground bg-card rounded-md cursor-pointer">Cancelar</button>
              <button type="submit" className="flex-1 min-h-12 bg-[#1E40AF] text-sm font-bold text-white rounded-md cursor-pointer flex items-center justify-center gap-1">Salvar <Check className="size-4" /></button>
            </div>
          </form>
        </>
      )}
    </main>
  )
}