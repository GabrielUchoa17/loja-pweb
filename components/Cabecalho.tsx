import Link from "next/link";
import BotaoAuth from "@/components/BotaoAuth";

/**
 * Cabeçalho do site — SERVER COMPONENT (padrão no App Router: sem "use client").
 *
 * <Link> do Next.js faz navegação no lado do cliente: troca só o conteúdo da
 * página sem recarregar o site inteiro, e ainda pré-carrega (prefetch) as
 * rotas que aparecem na tela.
 *
 * A única parte interativa (Entrar/Sair) fica isolada no <BotaoAuth />, que é
 * um Client Component. Assim o resto do cabeçalho continua no servidor.
 */
export default function Cabecalho() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-xl font-bold text-indigo-700">
          Loja PWeb
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-slate-700">
          <Link href="/" className="hover:text-indigo-700">
            Início
          </Link>
          <Link href="/produtos" className="hover:text-indigo-700">
            Produtos
          </Link>
          <Link href="/admin/produtos" className="hover:text-indigo-700">
            Admin
          </Link>
          <BotaoAuth />
        </nav>
      </div>
    </header>
  );
}
