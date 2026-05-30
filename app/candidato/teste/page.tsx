"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAccessibility } from "@/context/accessibility-context"
import { ProgressBar } from "@/components/ui/progress-bar"
import { VoiceGuideBox } from "@/components/ui/voice-guide-box"
import { auth, db } from "@/lib/firebase"
import { doc, updateDoc } from "firebase/firestore"
import { Pause, Play, Check, ChevronUp, ChevronDown } from "lucide-react"

interface TesteProgresso {
  concluido: boolean
  modulos: {
    organizacao: { concluido: boolean; ordem: string[] }
    situacoes:   { concluido: boolean; respostas: string[] }
    padroes:     { concluido: boolean; respostas: string[] }
  }
  moduloAtual: number
}

const tarefasOrganizacao = [
  { id: "1", texto: "Responder e-mails urgentes",  cor: "bg-blue-100 border-blue-300"   },
  { id: "2", texto: "Organizar arquivos",           cor: "bg-green-100 border-green-300"  },
  { id: "3", texto: "Participar de reunião",        cor: "bg-yellow-100 border-yellow-300"},
  { id: "4", texto: "Revisar relatório",            cor: "bg-purple-100 border-purple-300"},
  { id: "5", texto: "Atualizar planilha",           cor: "bg-pink-100 border-pink-300"   },
]

const situacoes = [
  {
    id: "1",
    pergunta: "Um colega pediu ajuda com uma tarefa enquanto você está ocupado. O que você faz?",
    opcoes: [
      { id: "a", texto: "Termino o que estou fazendo e ajudo depois" },
      { id: "b", texto: "Peço para outro colega ajudar" },
      { id: "c", texto: "Ajudo agora mesmo" },
    ],
  },
  {
    id: "2",
    pergunta: "Você não entendeu uma instrução do seu líder. O que você faz?",
    opcoes: [
      { id: "a", texto: "Peço para explicar de novo" },
      { id: "b", texto: "Tento fazer do meu jeito" },
      { id: "c", texto: "Pergunto a um colega" },
    ],
  },
  {
    id: "3",
    pergunta: "Você cometeu um erro em uma tarefa. O que você faz?",
    opcoes: [
      { id: "a", texto: "Aviso meu líder imediatamente" },
      { id: "b", texto: "Tento corrigir sozinho" },
      { id: "c", texto: "Espero alguém perceber" },
    ],
  },
]

const padroes = [
  { id: "1", sequencia: ["circulo","quadrado","circulo","quadrado"], opcoes: ["circulo","triangulo","quadrado"], correta: "circulo" },
  { id: "2", sequencia: ["vermelho","azul","vermelho","azul"],       opcoes: ["verde","vermelho","amarelo"],    correta: "vermelho" },
]

// Constrói o objeto de resultados que vai para o Firestore
function buildResultados(progresso: TesteProgresso) {
  // Módulo 1: prioridade de tarefas
  const ordemFinal = progresso.modulos.organizacao.ordem.map((id, pos) => ({
    posicao: pos + 1,
    tarefa: tarefasOrganizacao.find((t) => t.id === id)?.texto ?? id,
  }))

  // Módulo 2: respostas situacionais com texto
  const respostasSituacoes = situacoes.map((s, i) => {
    const opcaoId = progresso.modulos.situacoes.respostas[i]
    const opcao = s.opcoes.find((o) => o.id === opcaoId)
    return { pergunta: s.pergunta, resposta: opcao?.texto ?? opcaoId ?? "Não respondida" }
  })

  // Módulo 3: acertos de padrão
  const respostasPadroes = padroes.map((p, i) => {
    const resposta = progresso.modulos.padroes.respostas[i]
    return {
      sequencia: p.sequencia.join(" → "),
      resposta: resposta ?? "Não respondida",
      acertou: resposta === p.correta,
    }
  })

  const acertosPadroes = respostasPadroes.filter((r) => r.acertou).length
  const pontuacaoPadroes = Math.round((acertosPadroes / padroes.length) * 100)

  return {
    testeConcluidoEm: new Date().toISOString(),
    modulo1_organizacao: ordemFinal,
    modulo2_situacoes: respostasSituacoes,
    modulo3_padroes: respostasPadroes,
    modulo3_pontuacao: pontuacaoPadroes,
  }
}

export default function CandidatoTeste() {
  const router = useRouter()
  const { prefs } = useAccessibility()
  const [pausado, setPausado] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const [progresso, setProgresso] = useState<TesteProgresso>({
    concluido: false,
    modulos: {
      organizacao: { concluido: false, ordem: tarefasOrganizacao.map((t) => t.id) },
      situacoes:   { concluido: false, respostas: [] },
      padroes:     { concluido: false, respostas: [] },
    },
    moduloAtual: 1,
  })

  useEffect(() => {
    const saved = localStorage.getItem("incluiwork_teste_progresso")
    if (saved) {
      try { setProgresso(JSON.parse(saved)) } catch { /* ignore */ }
    }
  }, [])

  const salvarProgresso = (novo: TesteProgresso) => {
    setProgresso(novo)
    localStorage.setItem("incluiwork_teste_progresso", JSON.stringify(novo))
  }

  // Salva resultados no Firestore ao concluir
  const salvarResultadosFirestore = async (progressoFinal: TesteProgresso) => {
    const user = auth.currentUser
    if (!user) return
    setSalvando(true)
    try {
      const resultados = buildResultados(progressoFinal)
      await updateDoc(doc(db, "candidatos", user.uid), {
        testeConcluido: true,
        resultadosTeste: resultados,
      })
      localStorage.removeItem("incluiwork_teste_progresso")
    } catch (err) {
      console.error("Erro ao salvar resultados:", err)
    } finally {
      setSalvando(false)
    }
  }

  const moverTarefa = (index: number, direcao: "up" | "down") => {
    const novaOrdem = [...progresso.modulos.organizacao.ordem]
    const novoIndex = direcao === "up" ? index - 1 : index + 1
    if (novoIndex < 0 || novoIndex >= novaOrdem.length) return
    ;[novaOrdem[index], novaOrdem[novoIndex]] = [novaOrdem[novoIndex], novaOrdem[index]]
    salvarProgresso({ ...progresso, modulos: { ...progresso.modulos, organizacao: { ...progresso.modulos.organizacao, ordem: novaOrdem } } })
  }

  const concluirModulo1 = () =>
    salvarProgresso({ ...progresso, modulos: { ...progresso.modulos, organizacao: { ...progresso.modulos.organizacao, concluido: true } }, moduloAtual: 2 })

  const selecionarResposta = (situacaoId: string, opcaoId: string) => {
    const novas = [...progresso.modulos.situacoes.respostas]
    novas[situacoes.findIndex((s) => s.id === situacaoId)] = opcaoId
    salvarProgresso({ ...progresso, modulos: { ...progresso.modulos, situacoes: { ...progresso.modulos.situacoes, respostas: novas } } })
  }

  const concluirModulo2 = () =>
    salvarProgresso({ ...progresso, modulos: { ...progresso.modulos, situacoes: { ...progresso.modulos.situacoes, concluido: true } }, moduloAtual: 3 })

  const selecionarPadrao = (padraoId: string, resposta: string) => {
    const novas = [...progresso.modulos.padroes.respostas]
    novas[padroes.findIndex((p) => p.id === padraoId)] = resposta
    salvarProgresso({ ...progresso, modulos: { ...progresso.modulos, padroes: { ...progresso.modulos.padroes, respostas: novas } } })
  }

  const concluirModulo3 = async () => {
    const progressoFinal: TesteProgresso = {
      ...progresso,
      modulos: { ...progresso.modulos, padroes: { ...progresso.modulos.padroes, concluido: true } },
      moduloAtual: 4,
      concluido: true,
    }
    salvarProgresso(progressoFinal)
    await salvarResultadosFirestore(progressoFinal)
  }

  const renderForma = (tipo: string, tamanho = 40) => {
    const cores: Record<string, string> = { circulo:"#1E40AF", quadrado:"#16A34A", triangulo:"#DC2626", vermelho:"#DC2626", azul:"#1E40AF", verde:"#16A34A", amarelo:"#FACC15" }
    const cor = cores[tipo] || "#1E40AF"
    if (["circulo","vermelho","azul","verde","amarelo"].includes(tipo))
      return <svg width={tamanho} height={tamanho} aria-hidden="true"><circle cx={tamanho/2} cy={tamanho/2} r={tamanho/2-2} fill={cor}/></svg>
    if (tipo === "quadrado")
      return <svg width={tamanho} height={tamanho} aria-hidden="true"><rect x="2" y="2" width={tamanho-4} height={tamanho-4} fill={cor}/></svg>
    if (tipo === "triangulo")
      return <svg width={tamanho} height={tamanho} aria-hidden="true"><polygon points={`${tamanho/2},2 2,${tamanho-2} ${tamanho-2},${tamanho-2}`} fill={cor}/></svg>
    return null
  }

  // Tela de conclusão
  if (progresso.concluido) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-background px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-card border border-border rounded-xl p-8">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">Avaliação concluída!</h2>
            <p className="text-muted-foreground mb-8 font-medium">
              Suas respostas foram salvas no seu perfil e já estão visíveis para as empresas parceiras.
            </p>
            <div className="grid gap-3 mb-8 text-left">
              {[
                { titulo: "Módulo 1: Organizar e priorizar",  desc: "Raciocínio organizacional demonstrado"   },
                { titulo: "Módulo 2: Como você agiria?",      desc: "Tomada de decisão demonstrada"           },
                { titulo: "Módulo 3: Encontre o padrão",      desc: "Reconhecimento de padrões demonstrado"   },
              ].map((m) => (
                <div key={m.titulo} className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm">{m.titulo}</p>
                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => router.push("/vagas")}
              disabled={salvando}
              className="min-h-[56px] px-8 bg-[#1E40AF] text-white font-bold rounded-lg hover:opacity-90 transition-opacity cursor-pointer shadow-xs disabled:opacity-60"
            >
              {salvando ? "Salvando..." : "Finalizar e ver vagas"}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <ProgressBar currentStep={4} totalSteps={4} label="Avaliação de competências" />
        <div className="mt-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Avaliação de competências</h1>

          {prefs?.guiaVoz && (
            <VoiceGuideBox>
              Responda as questões abaixo no seu próprio ritmo. Não há tempo limite. Você pode pausar a qualquer momento.
            </VoiceGuideBox>
          )}

          <div className="sticky top-20 z-10 bg-card border border-border rounded-lg p-4 mb-6 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-bold text-foreground">
                  {progresso.moduloAtual === 1 && "Módulo 1: Organizar e priorizar"}
                  {progresso.moduloAtual === 2 && "Módulo 2: Como você agiria?"}
                  {progresso.moduloAtual === 3 && "Módulo 3: Encontre o padrão"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {progresso.moduloAtual === 1 && "Ordene os itens conforme sua prioridade."}
                  {progresso.moduloAtual === 2 && "Escolha a resposta que mais combina com você."}
                  {progresso.moduloAtual === 3 && "Escolha qual item completa o padrão."}
                </p>
              </div>
              <button
                onClick={() => pausado ? setPausado(false) : setPausado(true)}
                className={`w-14 h-14 flex items-center justify-center rounded-lg cursor-pointer border-0
                  ${pausado ? "bg-[#1E40AF] text-white" : "bg-muted text-foreground border border-border"}`}
                aria-label={pausado ? "Continuar avaliação" : "Pausar avaliação"}
              >
                {pausado ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {pausado && (
            <div className="bg-[#FACC15]/20 border border-[#FACC15] rounded-lg p-4 mb-6" role="alert">
              <p className="text-foreground font-medium">Avaliação pausada. Clique em play para continuar.</p>
            </div>
          )}

          {!pausado && (
            <>
              {/* Módulo 1 */}
              {progresso.moduloAtual === 1 && (
                <div className="space-y-4 animate-in fade-in-50">
                  <p className="text-muted-foreground text-sm font-medium">Não há resposta certa ou errada — queremos entender como você pensa.</p>
                  {progresso.modulos.organizacao.ordem.map((id, index) => {
                    const tarefa = tarefasOrganizacao.find((t) => t.id === id)!
                    return (
                      <div key={id} className={`${tarefa.cor} border-2 rounded-lg p-4 flex items-center gap-4`}>
                        <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-foreground shadow-xs shrink-0">{index + 1}</span>
                        <span className="flex-1 font-medium text-foreground">{tarefa.texto}</span>
                        <div className="flex flex-col gap-1">
                          <button onClick={() => moverTarefa(index, "up")} disabled={index === 0} className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-border rounded bg-white hover:bg-muted disabled:opacity-30 cursor-pointer" aria-label={`Mover ${tarefa.texto} para cima`}><ChevronUp className="w-5 h-5" /></button>
                          <button onClick={() => moverTarefa(index, "down")} disabled={index === progresso.modulos.organizacao.ordem.length - 1} className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-border rounded bg-white hover:bg-muted disabled:opacity-30 cursor-pointer" aria-label={`Mover ${tarefa.texto} para baixo`}><ChevronDown className="w-5 h-5" /></button>
                        </div>
                      </div>
                    )
                  })}
                  <button onClick={concluirModulo1} className="w-full min-h-[56px] mt-6 bg-[#1E40AF] text-white font-bold rounded-lg hover:opacity-90 cursor-pointer shadow-xs">Concluir Módulo 1</button>
                </div>
              )}

              {/* Módulo 2 */}
              {progresso.moduloAtual === 2 && (
                <div className="space-y-8 animate-in fade-in-50">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-600 shrink-0" />
                    <span className="text-green-700 font-semibold text-sm">Módulo 1 concluído!</span>
                  </div>
                  {situacoes.map((situacao, sIndex) => {
                    const respostaSelecionada = progresso.modulos.situacoes.respostas[sIndex]
                    return (
                      <div key={situacao.id} className="bg-card border-2 border-border rounded-xl p-6">
                        <p className="font-bold text-foreground mb-4">{situacao.pergunta}</p>
                        <div className="space-y-3">
                          {situacao.opcoes.map((opcao) => (
                            <button key={opcao.id} onClick={() => selecionarResposta(situacao.id, opcao.id)}
                              className={`w-full min-h-[64px] p-4 rounded-lg border-2 text-left transition-all cursor-pointer
                                ${respostaSelecionada === opcao.id ? "border-[#1E40AF] bg-[#1E40AF]/5 font-semibold" : "border-border hover:border-[#1E40AF]/50"}`}>
                              <span className="text-foreground">{opcao.texto}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  <button onClick={concluirModulo2} disabled={progresso.modulos.situacoes.respostas.filter(Boolean).length < situacoes.length}
                    className="w-full min-h-[56px] bg-[#1E40AF] text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-xs">
                    Concluir Módulo 2
                  </button>
                </div>
              )}

              {/* Módulo 3 */}
              {progresso.moduloAtual === 3 && (
                <div className="space-y-8 animate-in fade-in-50">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-600 shrink-0" />
                    <span className="text-green-700 font-semibold text-sm">Módulo 2 concluído!</span>
                  </div>
                  <p className="text-muted-foreground text-sm font-medium">Tome o tempo que precisar.</p>
                  {padroes.map((padrao, pIndex) => {
                    const respostaSelecionada = progresso.modulos.padroes.respostas[pIndex]
                    return (
                      <div key={padrao.id} className="bg-card border-2 border-border rounded-xl p-6">
                        <p className="font-bold text-foreground mb-4">Atividade {pIndex + 1}: Complete a sequência</p>
                        <div className="flex items-center gap-3 mb-6 flex-wrap">
                          {padrao.sequencia.map((forma, i) => <div key={i}>{renderForma(forma)}</div>)}
                          <div className="w-10 h-10 border-2 border-dashed border-muted-foreground rounded flex items-center justify-center">
                            <span className="text-muted-foreground font-bold">?</span>
                          </div>
                        </div>
                        <div className="flex gap-4 flex-wrap">
                          {padrao.opcoes.map((opcao) => (
                            <button key={opcao} onClick={() => selecionarPadrao(padrao.id, opcao)}
                              className={`min-w-[80px] min-h-[80px] p-4 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer
                                ${respostaSelecionada === opcao ? "border-[#1E40AF] bg-[#1E40AF]/5" : "border-border hover:border-[#1E40AF]/50"}`}
                              aria-label={`Selecionar ${opcao}`}>
                              {renderForma(opcao)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  <button onClick={concluirModulo3} disabled={progresso.modulos.padroes.respostas.filter(Boolean).length < padroes.length || salvando}
                    className="w-full min-h-[56px] bg-[#1E40AF] text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-xs">
                    {salvando ? "Salvando resultados..." : "Concluir Avaliação"}
                  </button>
                </div>
              )}
            </>
          )}

          <button onClick={() => setShowModal(true)} className="mt-8 min-h-[56px] px-6 border-2 border-[#1E40AF] text-[#1E40AF] font-bold rounded-lg hover:bg-[#1E40AF]/5 text-sm cursor-pointer">
            Voltar
          </button>
        </div>
      </div>

      {showModal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card rounded-xl p-6 z-50 w-full max-w-md shadow-xl border border-border animate-in zoom-in-95 duration-150" role="dialog" aria-modal="true">
            <h3 className="text-lg font-bold text-foreground mb-2">Sair da avaliação?</h3>
            <p className="text-muted-foreground mb-6 text-sm font-medium">Seu progresso será salvo e você pode continuar depois.</p>
            <div className="flex gap-4">
              <button onClick={() => setShowModal(false)} className="flex-1 min-h-[56px] border-2 border-input text-foreground rounded-lg hover:bg-muted cursor-pointer font-semibold text-sm">Cancelar</button>
              <button onClick={() => { localStorage.setItem("incluiwork_teste_progresso", JSON.stringify(progresso)); router.push("/candidato/cadastro") }}
                className="flex-1 min-h-[56px] bg-[#1E40AF] text-white rounded-lg hover:opacity-90 cursor-pointer font-bold text-sm">
                Confirmar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}