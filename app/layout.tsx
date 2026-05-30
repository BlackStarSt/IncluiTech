import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/navbar"
import { EmpresaAuthProvider } from "@/context/empresa-auth-context"
import { AccessibilityProvider } from "@/context/accessibility-context"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}>
        {/* Envolvendo a árvore global com os contextos que você já tem criados */}
        <EmpresaAuthProvider>
          <AccessibilityProvider>
            
            <Navbar />
            
            {/* O pt-20 evita que a Navbar fixa cubra o início do conteúdo */}
            <main className="flex-1 pt-20">
              {children}
            </main>

          </AccessibilityProvider>
        </EmpresaAuthProvider>
      </body>
    </html>
  )
}