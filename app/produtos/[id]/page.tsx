import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarProduto, listarIdsProdutos } from "@/lib/dados";
import { formatarPreco } from "@/lib/formatar";

/**
 * DETALHE DO PRODUTO (/produtos/[id]) — ROTA DINÂMICA + SSG.
 *
 * ROTA DINÂMICA: a pasta [id] entre colchetes vira um parâmetro. Acessar
 * /produtos/3 entrega params = { id: "3" } para a página.
 *
 * SSG (Static Site Generation): dados de produto mudam pouco, então geramos o
 * HTML de cada produto UMA VEZ, durante o build (npm run build), em vez de
 * consultar o banco a cada visita. A página fica muito mais rápida.
 */

/**
 * generateStaticParams roda no BUILD e diz ao Next.js QUAIS ids gerar.
 * Ex.: retorna [{ id: "1" }, { id: "2" }, ...] -> gera /produtos/1, /produtos/2...
 */
export async function generateStaticParams() {
  const ids = await listarIdsProdutos();
  return ids.map((id) => ({ id: String(id) }));
}

/**
 * dynamicParams = true (padrão): um produto criado DEPOIS do build também
 * funciona. Ele é gerado na primeira visita e depois fica em cache como os
 * outros. Quando o produto é editado, a Server Action chama
 * revalidatePath("/produtos/<id>") para regenerar a página.
 */
export const dynamicParams = true;

type DetalheProps = {
  params: Promise<{ id: string }>;
};

export default async function DetalheProduto({ params }: DetalheProps) {
  const { id } = await params;
  const produto = await buscarProduto(id);

  // Se o produto não existe, mostra a página 404 (app/not-found.tsx).
  if (!produto) notFound();

  const esgotado = produto.estoque === 0;

  return (
    <div className="space-y-6">
      <Link href="/produtos" className="text-sm text-indigo-700 hover:underline">
        ← Voltar para produtos
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        {produto.imagem_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={produto.imagem_url}
            alt={produto.nome}
            className="w-full rounded-lg border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex aspect-[3/2] items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            Sem imagem
          </div>
        )}

        <div className="space-y-4">
          <span className="text-sm uppercase tracking-wide text-slate-500">
            {produto.categoria?.nome}
          </span>
          <h1 className="text-3xl font-bold">{produto.nome}</h1>
          <p className="text-3xl font-bold text-indigo-700">
            {formatarPreco(produto.preco)}
          </p>
          <p
            className={`text-sm font-medium ${
              esgotado ? "text-red-600" : "text-emerald-600"
            }`}
          >
            {esgotado
              ? "Produto esgotado"
              : `${produto.estoque} unidade(s) em estoque`}
          </p>
          {produto.descricao && (
            <p className="leading-relaxed text-slate-700">{produto.descricao}</p>
          )}
        </div>
      </div>
    </div>
  );
}
