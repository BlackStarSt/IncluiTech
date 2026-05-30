"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { db } from "@/lib/firebase" // Conexão com o seu Firestore
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore"
import { Eye, ArrowLeft, ShieldCheck, User, Briefcase, ArrowRightLeft } from "lucide-react"

interface Candidato {
  id: string
  nome: string
  vaga: string
  matchTecnico: number
  matchAcessibilidade: number
  laudoCid: string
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
  const [vagaFiltro, setVagaFiltro] = useState<string>("todas")
  const [laudoVisivel, setLaudoVisivel] = useState<string[]>([])
  const [modalConfirmacao, setModalConfirmacao] = useState<string | null>(null)

  // 🔄 CONEXÃO EM TEMPO REAL: Escuta a coleção "candidatos" no Firestore
  useEffect(() => {
    const colRef = collection(db, "candidatos")
    
    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const lista: Candidato[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        nome: doc.data().nome || "",
        vaga: doc.data().vaga || "",
        matchTecnico: Number(doc.data().matchTecnico) || 0,
        matchAcessibilidade: Number(doc.data().matchAcessibilidade) || 0,
        laudoCid: doc.data().laudoCid || "Não informado",
        coluna: doc.data().coluna || "novos",
      }))
      
      setCandidatos(lista)
      setLoading(false)
    }, (error) => {
      console.error("Erro ao carregar candidatos do Firestore:", error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // 🔄 ATUALIZAÇÃO NO FIREBASE: Salva a nova etapa do candidato de forma permanente
  const handleMoverColuna = async (candidatoId: string, novaColuna: Candidato["coluna"]) => {
    try {
      const docRef = doc(db, "candidatos", candidatoId)
      await updateDoc(docRef, {
        coluna: novaColuna
      })
    } catch (error) {
      console.error("Erro ao mover candidato no Firestore:", error)
      alert("Não foi possível atualizar a etapa do candidato na nuvem.")
    }
  }

  const dispararConfirmacaoLaudo = (id: string) => {
    if (laudoVisivel.includes(id)) return
    setModalConfirmacao(id)
  }

  const confirmarVisualizarLaudo = () => {
    if (modalConfirmacao) {
      setLaudoVisivel(prev => [...prev, modalConfirmacao])
      setModalConfirmacao(null)
    }
  }

  const vagasDisponiveis = Array.from(new Set(candidatos.map(c => c.vaga)))

  const candidatosFiltrados = candidatos.filter(c => 
    vagaFiltro === "todas" ? true : c.vaga === vagaFiltro
  )

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-background">
        <p className="text-sm font-bold text-muted-foreground animate-pulse">Sincronizando quadro Kanban com o Firebase...</p>
      </div>
    )
  }

  return (
    <main className="min-h-[calc(100vh-80px)] bg-background px-6 py-12 pb-32">
      <div className="max-w-7xl mx-auto">
        
        {/* Botão Superior Voltar */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => router.push("/empresa/painel")}
            className="text-sm font-semibold text-[#1E40AF] hover:underline flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0"
          >
            <ArrowLeft className="size-4" /> Voltar para o painel
          </button>
        </div>

        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Triagem de Candidatos</h1>
            <p className="text-base text-muted-foreground font-medium mt-0.5">Altere as etapas dos candidatos diretamente nos seletores dos cards.</p>
          </div>

          {/* Filtro de Vagas */}
          <div className="w-full md:w-72">
            <label htmlFor="filtro-vaga" className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Filtrar por Vaga
            </label>
            <select
              id="filtro-vaga"
              value={vagaFiltro}
              onChange={(e) => setVagaFiltro(e.target.value)}
              className="w-full min-h-11 px-3 rounded-lg border-2 border-input bg-card text-sm font-semibold text-foreground focus:outline-hidden focus:border-[#1E40AF]"
            >
              <option value="todas">Todas as vagas abertas</option>
              {vagasDisponiveis.map(vaga => (
                <option key={vaga} value={vaga}>{vaga}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Kanban Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {colunas.map((coluna) => {
            const listaColuna = candidatosFiltrados.filter(c => c.coluna === coluna.id)
            return (
              <div key={coluna.id} className="bg-card border-2 border-border rounded-xl p-5 shadow-xs">
                <h2 className="font-bold text-foreground text-lg mb-4 flex items-center justify-between border-b border-border pb-3">
                  {coluna.titulo}
                  <span className="text-xs font-extrabold text-[#1E40AF] bg-[#1E40AF]/10 px-2.5 py-1 rounded-md">
                    {listaColuna.length}
                  </span>
                </h2>

                <div className="space-y-4">
                  {listaColuna.map((candidato) => (
                    <article key={candidato.id} className="bg-background border-2 border-border rounded-xl p-5 shadow-xs flex flex-col justify-between min-h-[260px]">
                      
                      {/* Topo do Card: Informações e Vaga */}
                      <div>
                        <div className="flex items-start gap-2.5 mb-2">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                            <User className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-foreground text-base leading-tight truncate">{candidato.nome}</h3>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground mt-1 bg-muted/50 px-2 py-0.5 rounded-sm max-w-full truncate">
                              <Briefcase className="size-3 shrink-0" /> {candidato.vaga}
                            </span>
                          </div>
                        </div>

                        {/* Indicadores de Match */}
                        <div className="space-y-2 my-4 text-xs font-bold">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Match Técnico:</span>
                            <span className="text-[#1E40AF]">{candidato.matchTecnico}%</span>
                          </div>
                          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-[#1E40AF]" style={{ width: `${candidato.matchTecnico}%` }} />
                          </div>
                          
                          <div className="flex justify-between mt-1">
                            <span className="text-muted-foreground">Acessibilidade:</span>
                            <span className="text-amber-600">{candidato.matchAcessibilidade}%</span>
                          </div>
                          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500" style={{ width: `${candidato.matchAcessibilidade}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* Ações Inferiores Fixas */}
                      <div className="space-y-3 pt-2 border-t border-border mt-auto">
                        
                        {/* SELETOR DE COLUNAS */}
                        <div>
                          <label htmlFor={`mover-${candidato.id}`} className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                            <ArrowRightLeft className="size-3 text-[#1E40AF]" /> Mover Etapa
                          </label>
                          <select
                            id={`mover-${candidato.id}`}
                            value={candidato.coluna}
                            onChange={(e) => handleMoverColuna(candidato.id, e.target.value as any)}
                            className="w-full min-h-10 px-2 rounded-md border border-input bg-card text-xs font-bold text-foreground focus:outline-hidden focus:border-[#1E40AF] cursor-pointer"
                          >
                            {colunas.map(col => (
                              <option key={col.id} value={col.id}>{col.titulo}</option>
                            ))}
                          </select>
                        </div>

                        {/* Exibição do Laudo */}
                        {laudoVisivel.includes(candidato.id) ? (
                          <div className="p-2 bg-emerald-500/5 border border-emerald-500/20 rounded-md text-center">
                            <span className="block text-[10px] font-bold text-emerald-600 uppercase mb-0.5">CID Verificado</span>
                            <p className="text-xs font-bold text-foreground">{candidato.laudoCid}</p>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => dispararConfirmacaoLaudo(candidato.id)}
                            className="min-h-10 w-full flex items-center justify-center gap-2 text-xs font-bold text-[#1E40AF] border border-[#1E40AF]/30 bg-card rounded-md hover:bg-[#1E40AF]/5 cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" /> Visualizar Laudo
                          </button>
                        )}
                      </div>

                    </article>
                  ))}

                  {listaColuna.length === 0 && (
                    <div className="p-8 border-2 border-dashed border-border rounded-xl bg-background/50 text-center">
                      <p className="text-xs font-semibold text-muted-foreground">Nenhum candidato nesta etapa</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Modal LGPD */}
      {modalConfirmacao && (
        <>
          <div className="fixed inset-0 bg-black/40 z-50" onClick={() => setModalConfirmacao(null)} />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-card border-2 border-border rounded-xl p-6 z-50 w-full max-w-sm shadow-xl">
            <div className="flex items-center gap-2 mb-3 text-[#1E40AF]"><ShieldCheck className="size-5" /><h3 className="text-lg font-bold text-foreground">Acesso Confidencial</h3></div>
            <p className="text-xs font-medium text-muted-foreground leading-relaxed mb-5">Ao acessar, você se compromete com o sigilo do dado sob as normas da LGPD.</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setModalConfirmacao(null)} className="flex-1 min-h-11 border-2 border-input text-sm font-bold text-foreground bg-card rounded-md cursor-pointer">Voltar</button>
              <button type="button" onClick={confirmarVisualizarLaudo} className="flex-1 min-h-11 bg-[#1E40AF] text-sm font-bold text-white rounded-md cursor-pointer">Acessar</button>
            </div>
          </div>
        </>
      )}
    </main>
  )
}