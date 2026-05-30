"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ShieldCheck, ArrowLeft, ArrowRight, Check } from "lucide-react"
import { db, auth } from "@/lib/firebase"
import { createUserWithEmailAndPassword } from "firebase/auth"
import { doc, setDoc } from "firebase/firestore"

// O array reflete as 5 etapas que compõem a jornada de preenchimento do perfil do usuário
const steps = ["Acessibilidade", "Dados pessoais", "Contato", "Experiência", "Apoio necessário"]

export default function CandidatoCadastroPage() {
  const router = useRouter()

  // Como a Acessibilidade (Passo 1) já foi feita na página anterior, começamos direto no índice 1 (Dados pessoais)
  const [step, setStep] = useState(1)
  const total = steps.length

  // Cálculo preciso do percentual com base nos 5 passos reais
  const progress = Math.round(((step + 1) / total) * 100)

  // Estados dos inputs nativos
  const [nome, setNome] = useState("")
  const [nascimento, setNascimento] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [senha, setSenha] = useState("")
  const [cargo, setCargo] = useState("")
  const [resumo, setResumo] = useState("")
  const [apoio, setApoio] = useState("")
  const [cid, setCid] = useState("")

  const [erro, setErro] = useState("")

  function validarEtapa() {
    setErro("")
    if (step === 1 && !nome.trim() || step === 1 && !nascimento.trim()) {
      setErro("Por favor, preencha todos os campos.")
      return false
    }
    if (step === 2) {
      if (!email.trim() || !telefone.trim() || !senha.trim()) {
        setErro("Por favor, preencha todos os campos de contato e senha.")
        return false
      }
      if (senha.length < 6) {
        setErro("A senha deve conter pelo menos 6 caracteres.")
        return false
      }
    }
    return true
  }

  async function next() {
    if (!validarEtapa()) return

    if (step < total - 1) {
      setStep((s) => s + 1)
    } else {
      try {
        // 1. Cria autenticação no Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, senha)

        // 2. Salva o perfil completo no Firestore na coleção 'candidatos'
        await setDoc(doc(db, "candidatos", userCredential.user.uid), {
          nome,
          nascimento,
          email,
          telefone,
          cargo,
          resumo,
          apoio,
          cid,
          createdAt: new Date().toISOString()
        })

        router.push("/candidato/teste")
      } catch (err: any) {
        setErro("Erro ao registrar no banco: " + err.message)
      }
    }
  }

  function back() {
    setErro("")
    // Se o usuário clicar em Voltar estando no primeiro formulário (Passo 2), ele retorna à página de Acessibilidade
    if (step === 1) {
      router.push("/candidato/acessibilidade")
    } else {
      setStep((s) => s - 1)
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 pb-32">
      {/* Indicador de progresso dinâmico */}
      <div>
        <p className="text-base font-semibold text-[#1E40AF]" aria-live="polite">
          {`Passo ${step + 1} de ${total} — ${steps[step]}`}
        </p>
        <div
          className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted border border-border"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label={`Progresso do cadastro: ${progress}%`}
        >
          <div className="h-full rounded-full bg-[#1E40AF] transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <h1 className="mt-8 text-3xl font-bold text-foreground tracking-tight">Cadastro do candidato</h1>

      <form
        className="mt-8 flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          next()
        }}
        noValidate
      >
        {/* Passo 2: Dados Pessoais (Índice 1) */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in-50 duration-200">
            <div>
              <label htmlFor="nome" className="block text-sm font-semibold text-foreground mb-1.5">Nome completo *</label>
              <input
                type="text"
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="Seu nome completo"
                required
              />
            </div>
            <div>
              <label htmlFor="nascimento" className="block text-sm font-semibold text-foreground mb-1.5">Data de nascimento *</label>
              <input
                type="date"
                id="nascimento"
                value={nascimento}
                onChange={(e) => setNascimento(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                required
              />
              <p className="mt-1.5 text-xs text-muted-foreground font-medium">Usada apenas para fins de cadastro institucional.</p>
            </div>
          </div>
        )}

        {/* Passo 3: Contato (Índice 2) */}
        {step === 2 && (
          <div className="space-y-5 animate-in fade-in-50 duration-200">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-1.5">E-mail *</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="seuemail@provedor.com"
                required
              />
            </div>
            <div>
              <label htmlFor="telefone" className="block text-sm font-semibold text-foreground mb-1.5">Telefone / WhatsApp *</label>
              <input
                type="tel"
                id="telefone"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="(00) 00000-0000"
                required
              />
            </div>
            <div>
              <label htmlFor="senha" className="block text-sm font-semibold text-foreground mb-1.5">Criar Senha *</label>
              <input
                type="password"
                id="senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                required
              />
            </div>
          </div>
        )}

        {/* Passo 4: Experiência (Índice 3) */}
        {step === 3 && (
          <div className="space-y-5 animate-in fade-in-50 duration-200">
            <div>
              <label htmlFor="cargo" className="block text-sm font-semibold text-foreground mb-1.5">Cargo desejado</label>
              <input
                type="text"
                id="cargo"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="Ex: Auxiliar Administrativo"
              />
            </div>
            <div>
              <label htmlFor="resumo" className="block text-sm font-semibold text-foreground mb-1.5">Resumo profissional</label>
              <textarea
                id="resumo"
                value={resumo}
                onChange={(e) => setResumo(e.target.value)}
                rows={5}
                className="w-full py-3 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF] resize-none leading-relaxed"
                placeholder="Conte brevemente sobre suas experiências e objetivos."
              />
            </div>
          </div>
        )}

        {/* Passo 5: Apoio necessário (Índice 4) */}
        {step === 4 && (
          <div className="space-y-5 animate-in fade-in-50 duration-200">
            <div>
              <label htmlFor="apoio" className="block text-sm font-semibold text-foreground mb-1.5">Recursos de apoio que você precisa no trabalho</label>
              <textarea
                id="apoio"
                value={apoio}
                onChange={(e) => setApoio(e.target.value)}
                rows={4}
                className="w-full py-3 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF] resize-none leading-relaxed"
                placeholder="Por exemplo: instruções adaptadas passo a passo, leitor de tela, mobiliário adaptado, flexibilidade de horário."
              />
            </div>
            <div>
              <label htmlFor="cid" className="block text-sm font-semibold text-foreground mb-1.5">CID ou laudo (opcional)</label>
              <input
                type="text"
                id="cid"
                value={cid}
                onChange={(e) => setCid(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="Ex: CID 10 - Q90"
              />
              <p className="mt-1.5 text-xs text-muted-foreground font-medium">Este dado é criptografado e só é exibido a empresas mediante sua autorização explícita.</p>
            </div>
          </div>
        )}

        {/* Mensagem de Erro */}
        {erro && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg" role="alert">
            <p className="text-sm font-semibold text-destructive">{erro}</p>
          </div>
        )}

        {/* Botões de Navegação */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between pt-2">
          <button
            type="button"
            onClick={back}
            className="w-full sm:w-auto min-h-14 px-6 rounded-md border-2 border-input bg-card text-base font-semibold text-foreground hover:bg-muted cursor-pointer flex items-center justify-center gap-2"
          >
            <ArrowLeft className="size-4" /> Voltar
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto min-h-14 px-8 rounded-md bg-[#1E40AF] text-base font-bold text-white hover:opacity-90 cursor-pointer flex items-center justify-center gap-2 shadow-xs"
          >
            {step === total - 1 ? (
              <>Ir para as avaliações <Check className="size-4" /></>
            ) : (
              <>Próximo passo <ArrowRight className="size-4" /></>
            )}
          </button>
        </div>
      </form>

      {/* Rodapé fixo de conformidade LGPD */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <ShieldCheck className="size-6 shrink-0 text-[#1E40AF]" aria-hidden="true" />
          <p className="text-xs sm:text-sm font-semibold text-foreground leading-relaxed">
            Seus dados estão protegidos e só serão vistos por empresas após sua expressa autorização.
          </p>
        </div>
      </div>
    </main>
  )
}