import Link from "next/link";
import CardProduto from "@/components/CardProduto";
import { listarDestaques } from "@/lib/dados";

/**
 * PÁGINA INICIAL (/) — SERVER COMPONENT.
 *
 * Um Server Component pode ser `async` e buscar dados direto no banco com
 * `await`, porque roda no servidor: a chave do banco e a consulta não vão
 * para o navegador; o navegador recebe só o HTML pronto.
 *
 * Como essa consulta não lê cookies nem a URL, o Next.js gera a página de
 * forma estática. Quando um produto é criado/editado/excluído, a Server Action
 * chama revalidatePath("/") e a página é gerada de novo.
 */
export default async function Home() {
  const destaques = await listarDestaques();

  return (
    <div className="space-y-10">
      <section className="rounded-xl bg-indigo-700 px-6 py-12 text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">Bem-vindo à Loja PWeb</h1>
        <p className="mt-2 max-w-xl text-indigo-100">
          Eletrônicos, livros e roupas com os melhores preços.
        </p>
        <Link
          href="/produtos"
          className="mt-6 inline-block rounded-md bg-white px-4 py-2 font-medium text-indigo-700 hover:bg-indigo-50"
        >
          Ver todos os produtos
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Produtos em destaque</h2>
        {destaques.length === 0 ? (
          <p className="text-slate-500">Nenhum produto cadastrado ainda.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Reaproveitamos o mesmo CardProduto, passando os dados por props */}
            {destaques.map((produto) => (
              <CardProduto key={produto.id} produto={produto} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
