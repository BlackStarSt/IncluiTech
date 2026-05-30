"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { collection, onSnapshot, addDoc, query, where, getDocs } from "firebase/firestore"
import {
  Briefcase, MapPin, Clock, User, Sparkles, CheckCircle2,
  Monitor, Armchair, HeartHandshake, Timer, ShieldCheck, Home, Search, X
} from "lucide-react"

interface Vaga {
  id: string
  cargo: string
  area: string
  modalidade: string
  senioridade: string
  descricao: string
  empresaId?: string
  nomeEmpresa?: string
  createdAt: string
  // Apoio à Inclusão — lidos diretamente do Firestore
  tecnologiasAssistivas: boolean
  mobiliarioAdaptado: boolean
  planoInclusao: boolean
  flexibilidadeHorario: boolean
  vagaExclusivaPcd: boolean
  homeOfficeIntegral: boolean
}

// Mapa de campos de apoio → label e ícone
const APOIO_MAP: Record<string, { label: string; icon: React.ElementType }> = {
  tecnologiasAssistivas:  { label: "Tecnologias assistivas",          icon: Monitor        },
  mobiliarioAdaptado:     { label: "Mobiliário adaptado",              icon: Armchair       },
  planoInclusao:          { label: "Plano de inclusão institucional",  icon: HeartHandshake },
  flexibilidadeHorario:   { label: "Flexibilidade de horário",         icon: Timer          },
  vagaExclusivaPcd:       { label: "Vaga exclusiva PCD",               icon: ShieldCheck    },
  homeOfficeIntegral:     { label: "Home office integral",             icon: Home           },
}

const SENIORIDADE_LABEL: Record<string, string> = {
  estagio: "Estágio", junior: "Júnior", pleno: "Pleno", senior: "Sênior",
}

const MODALIDADE_LABEL: Record<string, string> = {
  presencial: "Presencial", remoto: "Remoto", hibrido: "Híbrido",
}

// Retorna os itens de apoio ativos de uma vaga (direto do Firestore)
function getApoioAtivo(vaga: Vaga) {
  return Object.entries(APOIO_MAP).filter(
    ([key]) => vaga[key as keyof Vaga] === true
  )
}

export default function VagasPage() {
  const router = useRouter()
  const [vagas, setVagas] = useState<Vaga[]>([])
  const [loading, setLoading] = useState(true)
  const [candidaturasFeitas, setCandidaturasFeitas] = useState<Set<string>>(new Set())
  const [enviando, setEnviando] = useState<string | null>(null)

  // Filtros
  const [busca, setBusca] = useState("")
  const [filtroModalidade, setFiltroModalidade] = useState<string>("todas")
  const [filtroApoio, setFiltroApoio] = useState<string[]>([])

  // Carrega vagas em tempo real — todos os campos de apoio vêm do Firestore
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "vagas"), (snapshot) => {
      const lista: Vaga[] = snapshot.docs.map((d) => {
        const data = d.data()
        return {
          id: d.id,
          cargo:                data.cargo || "",
          area:                 data.area || "",
          modalidade:           data.modalidade || "",
          senioridade:          data.senioridade || "",
          descricao:            data.descricao || "",
          empresaId:            data.empresaId || "",
          nomeEmpresa:          data.nomeEmpresa || "",
          createdAt:            data.createdAt || "",
          // Apoio à Inclusão — lidos do banco, nunca hardcoded
          tecnologiasAssistivas: data.tecnologiasAssistivas ?? false,
          mobiliarioAdaptado:    data.mobiliarioAdaptado    ?? false,
          planoInclusao:         data.planoInclusao         ?? false,
          flexibilidadeHorario:  data.flexibilidadeHorario  ?? false,
          vagaExclusivaPcd:      data.vagaExclusivaPcd      ?? false,
          homeOfficeIntegral:    data.homeOfficeIntegral    ?? false,
        }
      })
      setVagas(lista)
      setLoading(false)
    }, (err) => {
      console.error("Erro ao carregar vagas:", err)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  // Carrega candidaturas já feitas pelo usuário logado
  useEffect(() => {
    const user = auth.currentUser
    if (!user) return
    const q = query(collection(db, "candidaturas"), where("candidatoId", "==", user.uid))
    getDocs(q).then((snapshot) => {
      setCandidaturasFeitas(new Set(snapshot.docs.map((d) => d.data().vagaId as string)))
    })
  }, [])

  const toggleFiltroApoio = (key: string) => {
    setFiltroApoio((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const limparFiltros = () => {
    setBusca("")
    setFiltroModalidade("todas")
    setFiltroApoio([])
  }

  const filtrosAtivos = busca.trim() !== "" || filtroModalidade !== "todas" || filtroApoio.length > 0

  // Aplica todos os filtros
  const vagasFiltradas = vagas.filter((v) => {
    const matchBusca =
      busca.trim() === "" ||
      v.cargo.toLowerCase().includes(busca.toLowerCase()) ||
      v.area.toLowerCase().includes(busca.toLowerCase())

    const matchModalidade =
      filtroModalidade === "todas" || v.modalidade === filtroModalidade

    const matchApoio =
      filtroApoio.length === 0 ||
      filtroApoio.every((key) => v[key as keyof Vaga] === true)

    return matchBusca && matchModalidade && matchApoio
  })

  const handleCandidatar = async (vaga: Vaga) => {
    const user = auth.currentUser
    if (!user) { router.push("/candidato/login"); return }
    if (candidaturasFeitas.has(vaga.id)) return

    setEnviando(vaga.id)
    try {
      await addDoc(collection(db, "candidaturas"), {
        vagaId:       vaga.id,
        candidatoId:  user.uid,
        cargo:        vaga.cargo,
        area:         vaga.area,
        modalidade:   vaga.modalidade,
        nomeEmpresa:  vaga.nomeEmpresa || "",
        empresaId:    vaga.empresaId   || "",
        candidatadoEm: new Date().toISOString(),
      })
      setCandidaturasFeitas((prev) => new Set(prev).add(vaga.id))
    } catch (err) {
      console.error("Erro ao candidatar:", err)
      alert("Erro ao enviar candidatura. Tente novamente.")
    } finally {
      setEnviando(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-background">
        <p className="text-sm font-bold text-muted-foreground animate-pulse">Carregando vagas...</p>
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 pb-32">

      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Vagas disponíveis</h1>
          <p className="text-base text-muted-foreground font-medium mt-0.5">
            {vagasFiltradas.length} {vagasFiltradas.length === 1 ? "vaga encontrada" : "vagas encontradas"}
          </p>
        </div>
        <button
          onClick={() => router.push("/candidato/curriculo")}
          className="flex items-center gap-2 text-sm font-bold text-[#1E40AF] border-2 border-[#1E40AF]/30 px-4 py-2 rounded-lg hover:bg-[#1E40AF]/5 transition-colors"
        >
          <User className="size-4" /> Meu perfil
        </button>
      </div>

      {/* Painel de Filtros */}
      <div className="bg-card border-2 border-border rounded-xl p-5 mb-8 space-y-5">

        {/* Busca por texto */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por cargo ou área..."
            className="w-full min-h-12 pl-10 pr-4 rounded-lg border-2 border-input bg-background text-sm font-medium text-foreground focus:outline-hidden focus:border-[#1E40AF]"
          />
        </div>

        {/* Filtro de Modalidade */}
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Modalidade</p>
          <div className="flex flex-wrap gap-2">
            {["todas", "presencial", "remoto", "hibrido"].map((m) => (
              <button
                key={m}
                onClick={() => setFiltroModalidade(m)}
                className={`min-h-9 px-4 rounded-lg text-xs font-bold border-2 transition-colors cursor-pointer
                  ${filtroModalidade === m
                    ? "bg-[#1E40AF] text-white border-[#1E40AF]"
                    : "bg-background text-foreground border-input hover:border-[#1E40AF]/50"
                  }`}
              >
                {m === "todas" ? "Todas" : MODALIDADE_LABEL[m]}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro de Apoio à Inclusão — chips vindos do APOIO_MAP */}
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-[#1E40AF]" /> Apoio à Inclusão
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(APOIO_MAP).map(([key, { label, icon: Icon }]) => {
              const ativo = filtroApoio.includes(key)
              return (
                <button
                  key={key}
                  onClick={() => toggleFiltroApoio(key)}
                  className={`min-h-9 px-3 rounded-lg text-xs font-bold border-2 flex items-center gap-1.5 transition-colors cursor-pointer
                    ${ativo
                      ? "bg-[#1E40AF] text-white border-[#1E40AF]"
                      : "bg-background text-foreground border-input hover:border-[#1E40AF]/50"
                    }`}
                >
                  <Icon className="size-3.5" /> {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Botão limpar filtros */}
        {filtrosAtivos && (
          <div className="pt-1 border-t border-border">
            <button
              onClick={limparFiltros}
              className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
            >
              <X className="size-3.5" /> Limpar filtros
            </button>
          </div>
        )}
      </div>

      {/* Lista de vagas */}
      {vagasFiltradas.length === 0 ? (
        <div className="p-12 border-2 border-dashed border-border rounded-xl text-center bg-card">
          <p className="text-sm font-medium text-muted-foreground">
            Nenhuma vaga encontrada com os filtros selecionados.
          </p>
          {filtrosAtivos && (
            <button onClick={limparFiltros} className="mt-4 text-sm font-bold text-[#1E40AF] underline">
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {vagasFiltradas.map((vaga) => {
            const apoio = getApoioAtivo(vaga)
            const jaCandidatou = candidaturasFeitas.has(vaga.id)

            return (
              <article key={vaga.id} className="p-6 bg-card border-2 border-border rounded-xl shadow-xs space-y-5">

                {/* Topo */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-bold text-foreground">{vaga.cargo}</h2>
                      {vaga.vagaExclusivaPcd && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-[#FACC15]/20 text-amber-700 border border-[#FACC15]/40">
                          <ShieldCheck className="size-3" /> PCD
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground font-medium">
                      {vaga.area      && <span className="flex items-center gap-1"><MapPin    className="size-3.5" /> {vaga.area}</span>}
                      {vaga.modalidade && <span className="flex items-center gap-1"><Briefcase className="size-3.5" /> {MODALIDADE_LABEL[vaga.modalidade] ?? vaga.modalidade}</span>}
                      {vaga.senioridade && <span className="flex items-center gap-1"><Clock    className="size-3.5" /> {SENIORIDADE_LABEL[vaga.senioridade] ?? vaga.senioridade}</span>}
                      {vaga.createdAt  && (
                        <span className="text-xs">
                          Publicada em {new Date(vaga.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Botão candidatura */}
                  <button
                    onClick={() => handleCandidatar(vaga)}
                    disabled={jaCandidatou || enviando === vaga.id}
                    className={`shrink-0 min-h-11 px-5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all cursor-pointer
                      ${jaCandidatou
                        ? "bg-emerald-500/10 text-emerald-600 border-2 border-emerald-500/30 cursor-default"
                        : "bg-[#1E40AF] text-white hover:opacity-90 shadow-xs disabled:opacity-60"
                      }`}
                  >
                    {jaCandidatou    ? <><CheckCircle2 className="size-4" /> Candidatura enviada</>
                     : enviando === vaga.id ? "Enviando..."
                     : "Candidatar-se"}
                  </button>
                </div>

                {/* Descrição */}
                {vaga.descricao && (
                  <p className="text-sm text-foreground leading-relaxed font-medium border-t border-border pt-4">
                    {vaga.descricao}
                  </p>
                )}

                {/* Apoio à Inclusão — renderizado 100% a partir dos dados do Firestore */}
                {apoio.length > 0 && (
                  <div className="border-t border-border pt-4 space-y-3">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Sparkles className="size-4 text-[#1E40AF]" /> Apoio à Inclusão oferecido
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {apoio.map(([key, { label, icon: Icon }]) => (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1E40AF]/5 text-[#1E40AF] border border-[#1E40AF]/20"
                        >
                          <Icon className="size-3.5" /> {label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              </article>
            )
          })}
        </div>
      )}

    </main>
  )
}
