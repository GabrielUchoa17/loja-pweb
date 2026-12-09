import Link from "next/link";
import ListaProdutosAdmin from "@/components/ListaProdutosAdmin";

/**
 * /admin/produtos — ÁREA RESTRITA.
 *
 * Quem não está logado nem chega aqui: o middleware.ts intercepta a
 * requisição e redireciona para /login.
 *
 * Esta página é Server Component (só monta o título e o botão "Novo"). A
 * tabela é o <ListaProdutosAdmin />, um Client Component que busca os
 * dados na API /api/produtos usando useEffect + useState.
 */
export default function AdminProdutosPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Gerenciar produtos</h1>
        <Link
          href="/admin/produtos/novo"
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          + Novo produto
        </Link>
      </div>

      <ListaProdutosAdmin />
    </div>
  );
}
