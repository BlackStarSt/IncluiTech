"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShieldCheck, ArrowRight } from "lucide-react"
// ✨ Importações Firebase
import { auth } from "@/lib/firebase" 
import { signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth"

export default function CandidatoLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(true)

  // ✨ VERIFICAÇÃO DE SESSÃO REAL (Firebase)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/candidato/curriculo")
      } else {
        setCarregando(false)
      }
    })
    return () => unsubscribe()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro("")

    if (!email.trim() || !senha.trim()) {
      setErro("Por favor, preencha todos os campos.")
      return
    }

    try {
      // ✨ AUTENTICAÇÃO NO FIREBASE
      await signInWithEmailAndPassword(auth, email, senha)
      router.push("/vagas")
    } catch (err: any) {
      console.error(err)
      setErro("E-mail ou senha incorretos. Verifique suas credenciais.")
    }
  }

  if (carregando) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground animate-pulse">Verificando sessão ativa...</p>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-lg shadow-sm border border-border p-8">
          <h1 className="text-2xl font-bold text-foreground text-center mb-2">Aceda à sua conta</h1>
          <p className="text-sm text-muted-foreground text-center mb-8">Insira os seus dados para continuar.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-2">E-mail</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-background focus:border-[#1E40AF] outline-hidden"
                placeholder="seuemail@provedor.com"
                required
              />
            </div>

            <div>
              <label htmlFor="senha" className="block text-sm font-semibold text-foreground mb-2">Senha</label>
              <input
                type="password"
                id="senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full min-h-14 px-4 rounded-lg border-2 border-input bg-background focus:border-[#1E40AF] outline-hidden"
                placeholder="Insira a sua senha"
                required
              />
            </div>

            {erro && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm font-semibold text-destructive">{erro}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-14 px-6 bg-[#1E40AF] text-white font-bold rounded-md hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer"
            >
              Entrar <ArrowRight className="size-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Ainda não tem conta?{" "}
            <Link href="/candidato/acessibilidade" className="text-[#1E40AF] font-bold hover:underline">
              Registe-se aqui
            </Link>
          </p>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <ShieldCheck className="size-6 shrink-0 text-[#1E40AF]" />
          <p className="text-xs font-semibold text-foreground leading-relaxed">
            Ligação segura e dados encriptados nos padrões da LGPD.
          </p>
        </div>
      </div>
    </div>
  )
}