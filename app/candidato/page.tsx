"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase" // Certifique-se que o seu ficheiro firebase.ts exporta estes
import { createUserWithEmailAndPassword } from "firebase/auth"
import { doc, setDoc } from "firebase/firestore"

interface FormErrors {
  nome?: string
  email?: string
  senha?: string
  confirmarSenha?: string
  geral?: string
}

export default function CandidatoRegistro() { // Alterado para export default
  const router = useRouter()
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)

  const validateField = (field: string, value: string) => {
    if (!value.trim()) {
      return `Por favor, preencha o campo ${field}.`
    }
    if (field === "Confirmar senha" && value !== senha) {
      return "As senhas não coincidem."
    }
    return ""
  }

  const handleBlur = async (field: string, fieldName: string, value: string) => {
    setTouched({ ...touched, [field]: true })
    let error = validateField(fieldName, value)
    if (!error && field === "email") {

    }

    setErrors({ ...errors, [field]: error })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    // Validação básica
    if (senha !== confirmarSenha) {
      setErrors({ confirmarSenha: "As senhas não coincidem." })
      return
    }

    setLoading(true)

    try {
      // 1. Criar utilizador no Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, senha)

      // 2. Criar documento do perfil no Firestore (banco de dados)
      await setDoc(doc(db, "candidatos", userCredential.user.uid), {
        nome: nome,
        email: email,
        createdAt: new Date().toISOString()
      })

      // 3. Redirecionar para o currículo após sucesso
      router.push("/candidato/curriculo")
    } catch (error: any) {
      console.error("Erro ao registrar:", error)
      setErrors({ geral: error.message || "Erro ao criar conta. Tente novamente." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-lg shadow-sm border border-border p-8">
          <h1 className="text-2xl font-bold text-foreground text-center mb-8">
            Crie sua conta no IncluiWork
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="nome" className="block text-sm font-medium text-foreground mb-2">
                Nome completo
              </label>
              <input
                type="text"
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                onBlur={() => handleBlur("nome", "Nome completo", nome)}
                className="w-full min-h-[56px] px-4 rounded-lg border border-input bg-background text-foreground \
                  focus:outline-hidden focus:ring-2 focus:ring-[#FACC15]"
                placeholder="Seu nome completo"
              />
              {touched.nome && errors.nome && (
                <p className="mt-2 text-sm text-destructive">{errors.nome}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                E-mail
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => handleBlur("email", "E-mail", email)}
                className="w-full min-h-[56px] px-4 rounded-lg border border-input bg-background text-foreground \
                  focus:outline-hidden focus:ring-2 focus:ring-[#FACC15]"
                placeholder="seu@email.com"
              />
              {touched.email && errors.email && (
                <p className="mt-2 text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="senha" className="block text-sm font-medium text-foreground mb-2">
                Senha
              </label>
              <input
                type="password"
                id="senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                onBlur={() => handleBlur("senha", "Senha", senha)}
                className="w-full min-h-[56px] px-4 rounded-lg border border-input bg-background text-foreground \
                  focus:outline-hidden focus:ring-2 focus:ring-[#FACC15]"
                placeholder="Crie uma senha"
              />
              {touched.senha && errors.senha && (
                <p className="mt-2 text-sm text-destructive">{errors.senha}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmarSenha" className="block text-sm font-medium text-foreground mb-2">
                Confirmar senha
              </label>
              <input
                type="password"
                id="confirmarSenha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                onBlur={() => handleBlur("confirmarSenha", "Confirmar senha", confirmarSenha)}
                className="w-full min-h-[56px] px-4 rounded-lg border border-input bg-background text-foreground \
                  focus:outline-hidden focus:ring-2 focus:ring-[#FACC15]"
                placeholder="Confirme sua senha"
              />
              {touched.confirmarSenha && errors.confirmarSenha && (
                <p className="mt-2 text-sm text-destructive">{errors.confirmarSenha}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[56px] px-6 bg-[#1E40AF] text-white font-medium rounded-lg \
                hover:opacity-90 transition-opacity focus:outline-hidden focus:ring-2 focus:ring-[#FACC15] cursor-pointer"
            >
              Criar conta
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link href="/candidato/login" className="text-[#1E40AF] font-medium hover:underline">
              Faça login
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Seus dados estão protegidos conforme a Lei Geral de Proteção de Dados (LGPD).
        </p>
      </div>
    </div>
  )
}