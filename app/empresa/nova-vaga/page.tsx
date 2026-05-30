"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check, Sparkles } from "lucide-react"
import { db } from "@/lib/firebase"
import { collection, addDoc } from "firebase/firestore"
import { auth } from "@/lib/firebase"

interface FormErrors {
  [key: string]: string
}

export default function EmpresaNovaVaga() {
  const router = useRouter()
  const user = auth.currentUser;

  const [formData, setFormData] = useState({
    empresa: "",
    cargo: "",
    area: "",
    senioridade: "",
    modalidade: "",
    descricao: "",
    tecnologiasAssistivas: false,
    mobiliarioAdaptado: false,
    planoInclusao: false,
    flexibilidadeHorario: false,
    vagaExclusivaPcd: false,
    homeOfficeIntegral: false,
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const handleChange = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value })

    if (errors[field]) {
      const novosErros = { ...errors }
      delete novosErros[field]
      setErrors(novosErros)
    }
  }

  const validarFormulario = () => {
    const novosErros: FormErrors = {}

    if (!formData.cargo.trim()) novosErros.cargo = "O título do cargo é obrigatório."
    if (!formData.area.trim()) novosErros.area = "A área de atuação é obrigatória."
    if (!formData.senioridade) novosErros.senioridade = "Selecione o nível de senioridade."
    if (!formData.modalidade) novosErros.modalidade = "Selecione a modalidade da vaga."
    if (!formData.descricao.trim()) novosErros.descricao = "A descrição dos requisitos da vaga é obrigatória."

    setErrors(novosErros)
    return Object.keys(novosErros).length === 0
  }

  // Lógica ajustada para Firebase, mantendo toda a estrutura original
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // 1. Mantemos sua validação original
    if (!validarFormulario()) return

    try {
      // 2. Conexão direta com o Firestore (banco de dados)
      // Substituímos o localStorage.setItem pela persistência na nuvem
      await addDoc(collection(db, "vagas"), {
        ...formData,
        empresaId: user?.uid, // O nome da empresa para exibição rápida
        createdAt: new Date().toISOString()
      })

      // 3. Redirecionamento original
      router.push("/empresa/painel")
    } catch (error) {
      console.error("Erro ao salvar no Firebase:", error)
      alert("Ocorreu um erro ao salvar os dados no banco.")
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background px-6 py-12 pb-32">
      <div className="max-w-2xl mx-auto">

        {/* Botão de Retorno Superior */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => router.push("/empresa/painel")}
            className="text-sm font-semibold text-[#1E40AF] hover:underline flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0"
          >
            <ArrowLeft className="size-4" /> Voltar para o painel
          </button>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-8 tracking-tight">
          Publicar nova vaga
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {/* Requisitos Técnicos */}
          <section className="space-y-5">
            <h2 className="text-xl font-bold text-foreground tracking-tight border-b border-border pb-2 flex items-center gap-2">
              Requisitos Técnicos
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="cargo" className="block text-sm font-semibold text-foreground mb-1.5">
                  Cargo *
                </label>
                <input
                  type="text"
                  id="cargo"
                  value={formData.cargo}
                  onChange={(e) => handleChange("cargo", e.target.value)}
                  className={`w-full min-h-14 px-4 rounded-lg border-2 bg-card text-base text-foreground focus:outline-hidden
                    ${errors.cargo ? "border-destructive focus:border-destructive" : "border-input focus:border-[#1E40AF]"}`}
                />
                {errors.cargo && (
                  <p className="mt-2 text-sm font-semibold text-destructive">{errors.cargo}</p>
                )}
              </div>

              <div>
                <label htmlFor="area" className="block text-sm font-semibold text-foreground mb-1.5">
                  Área de Atuação *
                </label>
                <input
                  type="text"
                  id="area"
                  value={formData.area}
                  onChange={(e) => handleChange("area", e.target.value)}
                  className={`w-full min-h-14 px-4 rounded-lg border-2 bg-card text-base text-foreground focus:outline-hidden
                    ${errors.area ? "border-destructive focus:border-destructive" : "border-input focus:border-[#1E40AF]"}`}
                  placeholder="Ex: Tecnologia, Saúde, Administrativo"
                />
                {errors.area && (
                  <p className="mt-2 text-sm font-semibold text-destructive">{errors.area}</p>
                )}
              </div>

              <div>
                <label htmlFor="senioridade" className="block text-sm font-semibold text-foreground mb-1.5">
                  Nível de senioridade *
                </label>
                <select
                  id="senioridade"
                  value={formData.senioridade}
                  onChange={(e) => handleChange("senioridade", e.target.value)}
                  className={`w-full min-h-14 px-4 rounded-lg border-2 bg-card text-base text-foreground focus:outline-hidden cursor-pointer font-medium
                    ${errors.senioridade ? "border-destructive focus:border-destructive" : "border-input focus:border-[#1E40AF]"}`}
                >
                  <option value="">Selecione a senioridade</option>
                  <option value="estagio">Estágio</option>
                  <option value="junior">Júnior</option>
                  <option value="pleno">Pleno</option>
                  <option value="senior">Sênior</option>
                </select>
                {errors.senioridade && (
                  <p className="mt-2 text-sm font-semibold text-destructive">{errors.senioridade}</p>
                )}
              </div>

              <div>
                <label htmlFor="modalidade" className="block text-sm font-semibold text-foreground mb-1.5">
                  Modalidade *
                </label>
                <select
                  id="modalidade"
                  value={formData.modalidade}
                  onChange={(e) => handleChange("modalidade", e.target.value)}
                  className={`w-full min-h-14 px-4 rounded-lg border-2 bg-card text-base text-foreground focus:outline-hidden cursor-pointer font-medium
                    ${errors.modalidade ? "border-destructive focus:border-destructive" : "border-input focus:border-[#1E40AF]"}`}
                >
                  <option value="">Selecione a modalidade</option>
                  <option value="presencial">Presencial</option>
                  <option value="remoto">Remoto</option>
                  <option value="hibrido">Híbrido</option>
                </select>
                {errors.modalidade && (
                  <p className="mt-2 text-sm font-semibold text-destructive">{errors.modalidade}</p>
                )}
              </div>

              <div>
                <label htmlFor="descricao" className="block text-sm font-semibold text-foreground mb-1.5">
                  Descrição da vaga *
                </label>
                <textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) => handleChange("descricao", e.target.value)}
                  className={`w-full min-h-32 px-4 py-3 rounded-lg border-2 bg-card text-base text-foreground leading-relaxed resize-none focus:outline-hidden
                    ${errors.descricao ? "border-destructive focus:border-destructive" : "border-input focus:border-[#1E40AF]"}`}
                  placeholder="Descreva as responsabilidades, requisitos e o escopo da posição..."
                />
                {errors.descricao && (
                  <p className="mt-2 text-sm font-semibold text-destructive">{errors.descricao}</p>
                )}
              </div>
            </div>
          </section>

          {/* Apoio à Inclusão */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-foreground tracking-tight border-b border-border pb-2 flex items-center gap-2">
              <Sparkles className="size-5 text-[#1E40AF]" /> Recursos de Acessibilidade Oferecidos
            </h2>
            <p className="text-sm text-muted-foreground font-medium mb-4">
              Selecione as acomodações disponíveis no ambiente de trabalho para garantir total transparência aos candidatos.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-4 min-h-14 p-4 bg-card border-2 border-border rounded-xl cursor-pointer hover:border-[#1E40AF]/40 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={formData.tecnologiasAssistivas}
                  onChange={(e) => handleChange("tecnologiasAssistivas", e.target.checked)}
                  className="w-5 h-5 rounded border-input text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span className="text-sm font-bold text-foreground">Tecnologias assistivas</span>
              </label>

              <label className="flex items-center gap-4 min-h-14 p-4 bg-card border-2 border-border rounded-xl cursor-pointer hover:border-[#1E40AF]/40 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={formData.mobiliarioAdaptado}
                  onChange={(e) => handleChange("mobiliarioAdaptado", e.target.checked)}
                  className="w-5 h-5 rounded border-input text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span className="text-sm font-bold text-foreground">Mobiliário adaptado</span>
              </label>

              <label className="flex items-center gap-4 min-h-14 p-4 bg-card border-2 border-border rounded-xl cursor-pointer hover:border-[#1E40AF]/40 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={formData.planoInclusao}
                  onChange={(e) => handleChange("planoInclusao", e.target.checked)}
                  className="w-5 h-5 rounded border-input text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span className="text-sm font-bold text-foreground">Plano de inclusão institucional</span>
              </label>

              <label className="flex items-center gap-4 min-h-14 p-4 bg-card border-2 border-border rounded-xl cursor-pointer hover:border-[#1E40AF]/40 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={formData.flexibilidadeHorario}
                  onChange={(e) => handleChange("flexibilidadeHorario", e.target.checked)}
                  className="w-5 h-5 rounded border-input text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span className="text-sm font-bold text-foreground">Flexibilidade de horário</span>
              </label>
            </div>

            {/* Alternadores Estilizados (Switches) */}
            <div className="pt-2 space-y-4">
              <div className="flex items-center justify-between min-h-16 p-4 bg-[#FACC15]/5 border-2 border-[#FACC15]/30 rounded-xl gap-4">
                <div className="min-w-0">
                  <span className="font-bold text-sm text-foreground block">Vaga exclusiva para pessoas com deficiência (PCD)</span>
                  <span className="text-xs text-muted-foreground font-medium block mt-0.5">Esta posição receberá apenas candidaturas elegíveis à cota.</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.vagaExclusivaPcd}
                  onClick={() => handleChange("vagaExclusivaPcd", !formData.vagaExclusivaPcd)}
                  className={`w-14 h-8 rounded-full transition-colors relative shrink-0 cursor-pointer p-1 flex items-center border-0 focus:outline-hidden
                    ${formData.vagaExclusivaPcd ? "bg-[#1E40AF]" : "bg-muted"}`}
                >
                  <span
                    className={`w-6 h-6 bg-white rounded-full transition-transform shadow-sm block
                      ${formData.vagaExclusivaPcd ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between min-h-16 p-4 bg-card border-2 border-border rounded-xl gap-4">
                <div className="min-w-0">
                  <span className="font-bold text-sm text-foreground block">Aceita home office integral (100% Remoto)</span>
                  <span className="text-xs text-muted-foreground font-medium block mt-0.5">O candidato poderá exercer as atividades de qualquer localidade.</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.homeOfficeIntegral}
                  onClick={() => handleChange("homeOfficeIntegral", !formData.homeOfficeIntegral)}
                  className={`w-14 h-8 rounded-full transition-colors relative shrink-0 cursor-pointer p-1 flex items-center border-0 focus:outline-hidden
                    ${formData.homeOfficeIntegral ? "bg-[#1E40AF]" : "bg-muted"}`}
                >
                  <span
                    className={`w-6 h-6 bg-white rounded-full transition-transform shadow-sm block
                      ${formData.homeOfficeIntegral ? "translate-x-6" : "translate-x-0"}`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Botão de Envio Principal */}
          <button
            type="submit"
            className="w-full min-h-14 px-6 bg-[#1E40AF] text-white font-bold rounded-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer shadow-xs text-base"
          >
            Publicar Vaga <Check className="size-4" />
          </button>
        </form>
      </div>
    </div>
  )
}