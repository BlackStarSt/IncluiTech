"use client"

import { Link } from "react-router-dom"
import { Shield, Eye, Heart } from "lucide-react"

export function QuemSomos() {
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
              Nossa missão é criar pontes entre candidatos com deficiência e empresas comprometidas com a inclusão real, 
              promovendo um ambiente de trabalho onde todos possam prosperar e contribuir com seu potencial máximo.
            </p>
          </div>
        </div>
      </section>

      {/* Pilares de Inclusão */}
      <section className="py-16 px-4" aria-labelledby="pilares-titulo">
        <div className="max-w-6xl mx-auto">
          <h2 id="pilares-titulo" className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
            Nossos Pilares de Inclusão
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Pilar 1 */}
            <article className="pillar-card bg-card rounded-lg p-8 shadow-sm border border-border">
              <div className="w-16 h-16 bg-[#1E40AF]/10 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-8 h-8 text-[#1E40AF]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Transparência de Dados</h3>
              <p className="text-secondary leading-relaxed">
                Seus dados pessoais e informações sobre sua deficiência são tratados com máxima segurança e confidencialidade. 
                Você controla o que compartilha e com quem.
              </p>
            </article>

            {/* Pilar 2 */}
            <article className="pillar-card bg-card rounded-lg p-8 shadow-sm border border-border">
              <div className="w-16 h-16 bg-[#1E40AF]/10 rounded-full flex items-center justify-center mb-6">
                <Eye className="w-8 h-8 text-[#1E40AF]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Acessibilidade de Base</h3>
              <p className="text-secondary leading-relaxed">
                Nossa tecnologia é construída com acessibilidade desde o código. Alto contraste, navegação por teclado, 
                leitores de tela e fonte ajustável estão disponíveis para todos.
              </p>
            </article>

            {/* Pilar 3 */}
            <article className="pillar-card bg-card rounded-lg p-8 shadow-sm border border-border">
              <div className="w-16 h-16 bg-[#1E40AF]/10 rounded-full flex items-center justify-center mb-6">
                <Heart className="w-8 h-8 text-[#1E40AF]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Match Inclusivo</h3>
              <p className="text-secondary leading-relaxed">
                Nosso algoritmo foca em competências e necessidades de suporte, não em limitações. 
                Conectamos candidatos a vagas onde possam realmente se desenvolver.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-16 px-4 bg-[#F8FAFC]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
            Pronto para fazer parte dessa transformação?
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/candidato/registro"
              className="w-full sm:w-auto min-h-[56px] px-8 bg-[#1E40AF] text-white font-medium rounded-lg 
                flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              Quero me cadastrar
            </Link>
            <Link
              to="/empresa/cadastro"
              className="w-full sm:w-auto min-h-[56px] px-8 border-2 border-[#1E40AF] text-[#1E40AF] font-medium rounded-lg 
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
          <p className="text-xs text-muted-foreground mt-2">
            Seus dados estão protegidos conforme a Lei Geral de Proteção de Dados (LGPD).
          </p>
        </div>
      </footer>
    </div>
  )
}
