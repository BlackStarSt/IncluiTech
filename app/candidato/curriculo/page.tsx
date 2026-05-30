"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { doc, getDoc, collection, query, where, onSnapshot } from "firebase/firestore"
import { signOut } from "firebase/auth"
import { User, Briefcase, FileText, Settings, LogOut, ArrowLeft, CheckCircle2, MapPin, Clock, Building2 } from "lucide-react"

interface Candidatura {
  id: string
  cargo: string
  area: string
  modalidade: string
  nomeEmpresa?: string
  candidatadoEm: string
}

export default function CandidatoPerfilPage() {
  const router = useRouter()
  const [perfil, setPerfil] = useState<any>(null)
  const [candidaturas, setCandidaturas] = useState<Candidatura[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        router.replace("/candidato/login")
        return
      }

      try {
        // Busca perfil do candidato
        const docRef = doc(db, "candidatos", user.uid)
        const docSnap = await getDoc(docRef)
        if (docSnap.exists()) {
          setPerfil({ ...docSnap.data(), email: user.email })
        }
      } catch (error) {
        console.error("Erro ao buscar perfil:", error)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [router])

  // Escuta em tempo real as candidaturas do candidato logado
  useEffect(() => {
    const user = auth.currentUser
    if (!user) return

    const q = query(
      collection(db, "candidaturas"),
      where("candidatoId", "==", user.uid)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const lista: Candidatura[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        cargo: doc.data().cargo || "",
        area: doc.data().area || "",
        modalidade: doc.data().modalidade || "",
        nomeEmpresa: doc.data().nomeEmpresa || "",
        candidatadoEm: doc.data().candidatadoEm || doc.data().createdAt || "",
      }))
      setCandidaturas(lista)
    }, (error) => {
      console.error("Erro ao buscar candidaturas:", error)
    })

    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    router.replace("/candidato/login")
  }

  const dadosExibicao = {
    nome: perfil?.nome || "Carregando...",
    cargo: perfil?.cargo || "Candidato",
    email: perfil?.email || "Carregando...",
    telefone: perfil?.telefone || "Não informado",
    nascimento: perfil?.nascimento || "Não informado",
    resumo: perfil?.resumo || "Resumo não disponível.",
    apoio: perfil?.apoio || "Nenhum recurso de apoio solicitado.",
    cid: perfil?.cid || ""
  }

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center">Carregando perfil...</main>
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 pb-32">
      {/* Botão de Retorno */}
      <div className="mb-8">
        <button
          type="button"
          onClick={() => router.push("/vagas")}
          className="text-sm font-semibold text-[#1E40AF] hover:underline flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0"
        >
          <ArrowLeft className="size-4" /> Voltar para o painel de vagas
        </button>
      </div>

      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#1E40AF]/10 border-2 border-[#1E40AF] flex items-center justify-center text-[#1E40AF] shrink-0">
            <User className="size-8 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">{dadosExibicao.nome}</h1>
            <p className="text-base text-muted-foreground font-medium mt-0.5">{dadosExibicao.cargo}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => alert("Funcionalidade de edição em desenvolvimento.")}
            className="flex-1 sm:flex-none min-h-11 px-5 rounded-md border-2 border-input bg-card text-sm font-bold text-foreground hover:bg-muted cursor-pointer flex items-center justify-center gap-2"
          >
            <Settings className="size-4" /> Editar perfil
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 sm:flex-none min-h-11 px-5 rounded-md border-2 border-destructive bg-card text-sm font-bold text-destructive hover:bg-destructive/5 cursor-pointer flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="size-4" /> Sair
          </button>
        </div>
      </div>

      {/* Grid Principal */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Coluna lateral */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-6 rounded-xl border-2 border-border bg-card space-y-5 shadow-xs">
            <h2 className="text-lg font-bold border-b border-border pb-2">Informações</h2>
            <div className="space-y-4">
              <div>
                <span className="block text-xs font-bold text-muted-foreground uppercase">E-mail</span>
                <span className="text-sm font-bold block break-all">{dadosExibicao.email}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-muted-foreground uppercase">Telefone</span>
                <span className="text-sm font-bold block">{dadosExibicao.telefone}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-muted-foreground uppercase">Nascimento</span>
                <span className="text-sm font-bold block">{dadosExibicao.nascimento}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna principal */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 rounded-xl border-2 border-border bg-card space-y-4 shadow-xs">
            <h2 className="text-lg font-bold flex items-center gap-2"><Briefcase className="size-5 text-[#1E40AF]" /> Sobre mim</h2>
            <p className="text-base text-foreground leading-relaxed font-medium">{dadosExibicao.resumo}</p>
          </div>

          <div className="p-6 rounded-xl border-2 border-border bg-card space-y-5 shadow-xs">
            <h2 className="text-lg font-bold flex items-center gap-2"><FileText className="size-5 text-[#1E40AF]" /> Recursos de Apoio</h2>
            <p className="text-sm font-semibold text-foreground leading-relaxed bg-[#1E40AF]/5 p-4 rounded-lg border border-[#1E40AF]/20">{dadosExibicao.apoio}</p>
            {dadosExibicao.cid && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                Laudo Verificado: {dadosExibicao.cid}
              </span>
            )}
          </div>
        </div>

        {/* Vídeo de Apresentação */}
        <div className="p-6 rounded-xl border-2 border-border bg-card space-y-4 shadow-xs">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <User className="size-5 text-[#1E40AF]" /> Vídeo de Apresentação
          </h2>
          {perfil?.videoUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
              <iframe src={perfil.videoUrl} className="w-full h-full" allowFullScreen />
            </div>
          ) : (
            <div className="p-8 border-2 border-dashed border-border rounded-lg text-center">
              <p className="text-sm text-muted-foreground font-medium">Nenhum vídeo adicionado ainda.</p>
              <button className="mt-4 text-sm font-bold text-[#1E40AF] underline">Adicionar vídeo</button>
            </div>
          )}
        </div>

        {/* Resultados dos Testes */}
        <div className="p-6 rounded-xl border-2 border-border bg-card space-y-4 shadow-xs">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <CheckCircle2 className="size-5 text-[#1E40AF]" /> Resultados dos Testes
          </h2>
          <div className="space-y-3">
            {perfil?.testes && perfil.testes.length > 0 ? (
              perfil.testes.map((teste: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
                  <div>
                    <p className="text-sm font-bold text-foreground">{teste.nome}</p>
                    <p className="text-xs text-muted-foreground">{new Date(teste.data).toLocaleDateString()}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1E40AF]/10 text-[#1E40AF]">
                    {teste.pontuacao}%
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground font-medium">Nenhum teste realizado ainda.</p>
            )}
          </div>
        </div>

        {/* Vagas Candidatadas — ocupa a largura total */}
        <div className="md:col-span-3 p-6 rounded-xl border-2 border-border bg-card space-y-4 shadow-xs">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Briefcase className="size-5 text-[#1E40AF]" /> Vagas Candidatadas
            <span className="ml-auto text-xs font-extrabold text-[#1E40AF] bg-[#1E40AF]/10 px-2.5 py-1 rounded-md">
              {candidaturas.length}
            </span>
          </h2>

          {candidaturas.length === 0 ? (
            <div className="p-8 border-2 border-dashed border-border rounded-xl text-center">
              <p className="text-sm font-medium text-muted-foreground">Você ainda não se candidatou a nenhuma vaga.</p>
              <button
                onClick={() => router.push("/vagas")}
                className="mt-4 text-sm font-bold text-[#1E40AF] underline"
              >
                Ver vagas disponíveis
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {candidaturas.map((c) => (
                <article key={c.id} className="p-5 rounded-xl border-2 border-border bg-background space-y-3">
                  <div>
                    <h3 className="font-bold text-foreground text-base">{c.cargo}</h3>
                    {c.nomeEmpresa && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground mt-0.5">
                        <Building2 className="size-3" /> {c.nomeEmpresa}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="size-3" /> {c.area || "Área não informada"}</span>
                    <span className="flex items-center gap-1"><Briefcase className="size-3" /> {c.modalidade || "—"}</span>
                    {c.candidatadoEm && (
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {new Date(c.candidatadoEm).toLocaleDateString("pt-BR")}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#1E40AF]/10 text-[#1E40AF] border border-[#1E40AF]/20">
                    Candidatura enviada
                  </span>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
