import Form from "next/form";
import CardProduto from "@/components/CardProduto";
import { listarProdutos } from "@/lib/dados";

/**
 * LISTAGEM DE PRODUTOS (/produtos) com PESQUISA — Server Component.
 *
 * O termo pesquisado vai na URL: /produtos?busca=fone
 * A página recebe a prop `searchParams` (os parâmetros da URL) e filtra a
 * consulta no servidor. Vantagens de guardar a busca na URL: dá para
 * compartilhar o link, atualizar a página ou usar o botão "voltar".
 *
 * No Next.js 15+ `searchParams` é uma Promise, por isso usamos `await`.
 * Ler searchParams torna a página DINÂMICA (gerada a cada requisição),
 * o que faz sentido, pois o resultado depende do que foi digitado.
 */
type ProdutosPageProps = {
  searchParams: Promise<{ [chave: string]: string | string[] | undefined }>;
};

export default async function ProdutosPage({ searchParams }: ProdutosPageProps) {
  const { busca } = await searchParams;
  const termo = typeof busca === "string" ? busca.trim() : "";

  const produtos = await listarProdutos(termo);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Produtos</h1>

      {/*
        <Form> do Next.js (next/form): com action="/produtos" e método GET,
        ao enviar ele navega para /produtos?busca=<texto> sem recarregar a
        página inteira. Funciona mesmo sem JavaScript (vira um form comum).
      */}
      <Form action="/produtos" className="flex max-w-xl gap-2">
        <input
          name="busca"
          defaultValue={termo}
          placeholder="Pesquisar por nome..."
          className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2"
        />
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          Pesquisar
        </button>
      </Form>

      {termo && (
        <p className="text-sm text-slate-600">
          {produtos.length} resultado(s) para <strong>&quot;{termo}&quot;</strong>
        </p>
      )}

      {produtos.length === 0 ? (
        <p className="text-slate-500">Nenhum produto encontrado.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {produtos.map((produto) => (
            <CardProduto key={produto.id} produto={produto} />
          ))}
        </div>
      )}
    </div>
  );
}
