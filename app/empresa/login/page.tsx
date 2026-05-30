"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { auth } from "@/lib/firebase" // ✨ Importa a instância autenticada
import { signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth"

export default function EmpresaLogin() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(true)

  // ✨ TRAVA DE SEGURANÇA: Se já estiver logado pelo Firebase, pula direto para o Painel
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/empresa/painel")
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
      setErro("Por favor, preencha o e-mail e a senha.")
      return
    }

    try {
      // ✨ AUTENTICAÇÃO REAL NO FIREBASE
      await signInWithEmailAndPassword(auth, email, senha)
      router.push("/empresa/painel")
    } catch (err: any) {
      console.error(err)
      setErro("E-mail ou senha incorretos. Verifique suas credenciais.")
    }
  }

  if (carregando) return null // Evita flicker na tela enquanto verifica sessão

  return (
    <div className="min-h-[calc(100vh-80px)] bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-lg shadow-sm border border-border p-8">
          <h1 className="text-2xl font-bold text-foreground text-center mb-8">
            Acesse o painel da sua empresa
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                E-mail corporativo
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[56px] px-4 rounded-lg border border-input bg-background text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="contato@empresa.com"
                required
              />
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
                className="w-full min-h-[56px] px-4 rounded-lg border border-input bg-background text-foreground focus:outline-hidden focus:border-[#1E40AF]"
                placeholder="Digite sua senha"
                required
              />
            </div>

            {erro && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg" role="alert">
                <p className="text-sm text-destructive">{erro}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[56px] px-6 bg-[#1E40AF] text-white font-medium rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              Entrar
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Ainda não tem conta?{" "}
            <Link href="/empresa/cadastro" className="text-[#1E40AF] font-medium hover:underline">
              Cadastre sua empresa
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}