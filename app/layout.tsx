import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Cabecalho from "@/components/Cabecalho";
import Rodape from "@/components/Rodape";
import "./globals.css";

/**
 * LAYOUT RAIZ (app/layout.tsx)
 *
 * Envolve TODAS as páginas do site. O que está aqui (cabeçalho, menu e
 * rodapé) aparece em todas as rotas, e só o {children} muda: é nele que o
 * Next.js coloca o conteúdo do page.tsx da rota acessada.
 *
 * Ao navegar entre páginas com <Link>, o layout NÃO é recarregado; só o
 * {children} é trocado.
 */

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

// Metadados: viram as tags <title> e <meta name="description"> do HTML.
export const metadata: Metadata = {
  title: "Loja PWeb",
  description: "Loja virtual — projeto final de Programação Web",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <Cabecalho />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
        <Rodape />
      </body>
    </html>
  );
}
