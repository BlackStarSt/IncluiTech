"use client"

import Link from "next/link"
import { Shield, Eye, Heart } from "lucide-react"

export default function QuemSomosPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            Conectando talentos, eliminando barreiras
          </h1>
          <p className="text-lg md:text-xl text-secondary leading-relaxed max-w-3xl mx-auto">
            Somos uma plataforma de recrutamento inclusivo, focada em transformar o mercado de trabalho para pessoas com deficiência (PCD).
          </p>
        </div>
      </section>

      {/* Nossa Missão */}
      <section className="py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-card rounded-lg border-l-4 border-[#1E40AF] p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-foreground mb-4">Nossa Missão</h2>
            <p className="text-secondary leading-relaxed">
              Acreditamos que a diversidade fortalece as organizações e que cada pessoa tem talentos únicos a oferecer. 
              Nossa missão é criar pontes entre candidatos com deficiência e empresas comprometidas com a inclusão real.
            </p>
          </div>
        </div>
      </section>

      {/* Seção de Valores */}
      <section className="py-12 px-4 max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm text-center">
          <Shield className="size-8 mx-auto text-[#1E40AF] mb-3" />
          <h3 className="font-bold text-lg mb-2">Segurança</h3>
          <p className="text-sm text-muted-foreground">Processos transparentes e validados de ponta a ponta.</p>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm text-center">
          <Eye className="size-8 mx-auto text-[#1E40AF] mb-3" />
          <h3 className="font-bold text-lg mb-2">Visibilidade</h3>
          <p className="text-sm text-muted-foreground">Destacamos o potencial cognitivo real acima de currículos tradicionais.</p>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm text-center">
          <Heart className="size-8 mx-auto text-[#1E40AF] mb-3" />
          <h3 className="font-bold text-lg mb-2">Inclusão Real</h3>
          <p className="text-sm text-muted-foreground">Foco no Emprego Apoiado e no acompanhamento contínuo.</p>
        </div>
      </section>

      {/* Chamada para Ação */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
            Pronto para fazer parte dessa transformação?
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/candidato/acessibilidade"
              className="w-full sm:w-auto min-h-[56px] px-8 bg-[#1E40AF] text-white font-medium rounded-lg \
                flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              Quero me cadastrar
            </Link>
            <Link
              href="/empresa/cadastro"
              className="w-full sm:w-auto min-h-[56px] px-8 border-2 border-[#1E40AF] text-[#1E40AF] font-medium rounded-lg \
                flex items-center justify-center hover:bg-[#1E40AF]/5 transition-colors"
            >
              Cadastrar minha empresa
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-card border-t border-border">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            IncluiWork - Plataforma de Recrutamento Inclusivo
          </p>
        </div>
      </footer>
    </div>
  )
}