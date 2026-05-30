"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { db } from "@/lib/firebase"
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore"
import { ArrowLeft, User, Briefcase } from "lucide-react"

interface Candidato {
  id: string
  nome: string
  vaga: string
  coluna: "novos" | "avaliacao" | "entrevista"
}

const colunas = [
  { id: "novos" as const, titulo: "Novos Candidatos" },
  { id: "avaliacao" as const, titulo: "Em Avaliação" },
  { id: "entrevista" as const, titulo: "Entrevista Agendada" },
]

export default function TriagemPage() {
  const router = useRouter()
  const [candidatos, setCandidatos] = useState<Candidato[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Escuta em tempo real a coleção "candidatos"
    const unsubscribe = onSnapshot(collection(db, "candidatos"), (snapshot) => {
      const lista = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Candidato[]
      setCandidatos(lista)
      setLoading(false)
    }, (error) => {
      console.error("Erro ao buscar dados:", error)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const handleMoverColuna = async (id: string, novaColuna: Candidato["coluna"]) => {
    try {
      const docRef = doc(db, "candidatos", id)
      await updateDoc(docRef, { coluna: novaColuna })
    } catch (error) {
      console.error("Erro ao atualizar etapa:", error)
      alert("Falha ao mover candidato. Verifique sua conexão.")
    }
  }

  if (loading) return <div className="p-10 text-center font-bold">Carregando triagem...</div>

  return (
    <main className="p-6 max-w-7xl mx-auto min-h-screen">
      <button 
        onClick={() => router.back()} 
        className="mb-6 flex items-center gap-2 text-sm font-bold text-[#1E40AF] hover:underline"
      >
        <ArrowLeft className="size-4" /> Voltar
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {colunas.map((col) => (
          <div key={col.id} className="bg-card border-2 border-border rounded-xl p-5 shadow-sm">
            <h2 className="font-bold text-lg mb-4 text-foreground">{col.titulo}</h2>
            <div className="space-y-4">
              {candidatos.filter(c => c.coluna === col.id).map(candidato => (
                <article key={candidato.id} className="bg-background border-2 border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="size-4 text-muted-foreground" />
                    <h3 className="font-bold text-sm">{candidato.nome}</h3>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="size-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">{candidato.vaga}</p>
                  </div>
                  
                  <select 
                    value={candidato.coluna}
                    onChange={(e) => handleMoverColuna(candidato.id, e.target.value as Candidato["coluna"])}
                    className="w-full text-xs p-2 border-2 border-input rounded-md bg-card font-bold cursor-pointer"
                  >
                    {colunas.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}
                  </select>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}