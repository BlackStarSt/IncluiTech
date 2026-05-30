"use client"

import { useState } from "react"
import { useRouter } from "next/navigation" 
import Link from "next/link" 
import { ProgressBar } from "@/components/ui/progress-bar"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { db, auth } from "@/lib/firebase"
import { createUserWithEmailAndPassword } from "firebase/auth"
import { doc, setDoc } from "firebase/firestore"

interface FormErrors {
  [key: string]: string
}

export default function EmpresaCadastro() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    nomeEmpresa: "",
    cnpj: "",
    setor: "",
    telefone: "",
    site: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  })

  const [errors, setErrors] = useState<FormErrors>({})

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      const newErrors = { ...errors }
      delete newErrors[field]
      setErrors(newErrors)
    }
  }

  const validateStep1 = () => {
    const newErrors: FormErrors = {}
    if (!formData.nomeEmpresa.trim()) newErrors.nomeEmpresa = "Por favor, preencha o nome da empresa."
    if (!formData.cnpj.trim()) newErrors.cnpj = "Por favor, preencha o CNPJ."
    if (!formData.setor.trim()) newErrors.setor = "Por favor, preencha o setor de atuação."
    if (!formData.telefone.trim()) newErrors.telefone = "Por favor, preencha o telefone de contato."

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return false
    }
    return true
  }

  const validateStep2 = () => {
    const newErrors: FormErrors = {}
    if (!formData.email.trim()) newErrors.email = "Por favor, preencha o e-mail corporativo."
    if (!formData.senha.trim()) newErrors.senha = "Por favor, preencha a senha."
    if (formData.senha.length < 6) newErrors.senha = "A senha deve ter pelo menos 6 caracteres."
    if (!formData.confirmarSenha.trim()) {
      newErrors.confirmarSenha = "Por favor, confirme a senha."
    } else if (formData.confirmarSenha !== formData.senha) {
      newErrors.confirmarSenha = "As senhas não coincidem."
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return false
    }
    return true
  }

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateStep2()) return

    setLoading(true)
    try {
      // 1. Cria a conta no Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.senha)

      // 2. Salva o perfil no Firestore usando o UID como ID do documento
      const { senha, confirmarSenha, ...dadosSeguros } = formData
      await setDoc(doc(db, "empresas", userCredential.user.uid), {
        ...dadosSeguros,
        uid: userCredential.user.uid,
        createdAt: new Date().toISOString()
      })
      
      router.push("/empresa/painel")
    } catch (error: any) {
      console.error("Erro ao salvar empresa:", error)
      if (error.code === "auth/email-already-in-use") {
        setErrors({ email: "Este e-mail já está cadastrado." })
        setStep(2)
      } else {
        setErrors({ geral: "Erro ao criar conta. Tente novamente." })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background px-4 py-12">
      <div className="max-w-md mx-auto">
        <ProgressBar
          currentStep={step}
          totalSteps={2}
          label={step === 1 ? "Dados da Empresa" : "Dados de Acesso"}
        />

        <div className="mt-8 bg-card rounded-lg shadow-sm border border-border p-8">
          <h1 className="text-2xl font-bold text-foreground text-center mb-8 tracking-tight">
            Cadastre sua empresa no IncluiWork
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {step === 1 && (
              <>
                <div>
                  <label htmlFor="nomeEmpresa" className="block text-sm font-semibold text-foreground mb-1.5">
                    Nome da empresa *
                  </label>
                  <input
                    type="text"
                    id="nomeEmpresa"
                    value={formData.nomeEmpresa}
                    onChange={(e) => handleChange("nomeEmpresa", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    required
                  />
                  {errors.nomeEmpresa && <p className="mt-2 text-sm font-semibold text-destructive">{errors.nomeEmpresa}</p>}
                </div>

                <div>
                  <label htmlFor="cnpj" className="block text-sm font-semibold text-foreground mb-1.5">
                    CNPJ *
                  </label>
                  <input
                    type="text"
                    id="cnpj"
                    value={formData.cnpj}
                    onChange={(e) => handleChange("cnpj", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    placeholder="00.000.000/0000-00"
                    required
                  />
                  {errors.cnpj && <p className="mt-2 text-sm font-semibold text-destructive">{errors.cnpj}</p>}
                </div>

                <div>
                  <label htmlFor="setor" className="block text-sm font-semibold text-foreground mb-1.5">
                    Setor de atuação *
                  </label>
                  <input
                    type="text"
                    id="setor"
                    value={formData.setor}
                    onChange={(e) => handleChange("setor", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    placeholder="Ex: Tecnologia, Saúde, Educação"
                    required
                  />
                  {errors.setor && <p className="mt-2 text-sm font-semibold text-destructive">{errors.setor}</p>}
                </div>

                <div>
                  <label htmlFor="telefone" className="block text-sm font-semibold text-foreground mb-1.5">
                    Telefone de contato *
                  </label>
                  <input
                    type="tel"
                    id="telefone"
                    value={formData.telefone}
                    onChange={(e) => handleChange("telefone", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    placeholder="(00) 0000-0000"
                    required
                  />
                  {errors.telefone && <p className="mt-2 text-sm font-semibold text-destructive">{errors.telefone}</p>}
                </div>

                <div>
                  <label htmlFor="site" className="block text-sm font-semibold text-foreground mb-1.5">
                    Site (opcional)
                  </label>
                  <input
                    type="url"
                    id="site"
                    value={formData.site}
                    onChange={(e) => handleChange("site", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    placeholder="https://www.empresa.com.br"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full min-h-14 px-6 bg-[#1E40AF] text-white font-bold rounded-md hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-2 text-base shadow-xs"
                >
                  Próximo passo <ArrowRight className="size-4" />
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-1.5">
                    E-mail corporativo *
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    placeholder="contato@empresa.com"
                    required
                  />
                  {errors.email && <p className="mt-2 text-sm font-semibold text-destructive">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="senha" className="block text-sm font-semibold text-foreground mb-1.5">
                    Senha *
                  </label>
                  <input
                    type="password"
                    id="senha"
                    value={formData.senha}
                    onChange={(e) => handleChange("senha", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    placeholder="Mínimo 6 caracteres"
                    required
                  />
                  {errors.senha && <p className="mt-2 text-sm font-semibold text-destructive">{errors.senha}</p>}
                </div>

                <div>
                  <label htmlFor="confirmarSenha" className="block text-sm font-semibold text-foreground mb-1.5">
                    Confirmar senha *
                  </label>
                  <input
                    type="password"
                    id="confirmarSenha"
                    value={formData.confirmarSenha}
                    onChange={(e) => handleChange("confirmarSenha", e.target.value)}
                    className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-card text-base text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                    required
                  />
                  {errors.confirmarSenha && <p className="mt-2 text-sm font-semibold text-destructive">{errors.confirmarSenha}</p>}
                </div>

                {errors.geral && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm font-semibold text-destructive">{errors.geral}</p>
                  </div>
                )}

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 min-h-14 px-6 border-2 border-input bg-card text-base font-semibold text-foreground hover:bg-muted rounded-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="size-4" /> Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 min-h-14 px-6 bg-[#1E40AF] text-white font-bold rounded-md hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-2 text-base shadow-xs disabled:opacity-60"
                  >
                    {loading ? "Criando..." : "Criar conta"} <Check className="size-4" />
                  </button>
                </div>
              </>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link href="/empresa/login" className="text-[#1E40AF] font-bold hover:underline">
              Faça login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
