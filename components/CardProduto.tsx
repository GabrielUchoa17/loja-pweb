import Link from "next/link";
import { formatarPreco } from "@/lib/formatar";
import type { Produto } from "@/lib/tipos";

/**
 * Card de produto REUTILIZÁVEL — Server Component.
 *
 * PROPS: são os "parâmetros" de um componente. Quem usa o card passa os dados
 * assim: <CardProduto produto={p} />. O card não busca nada sozinho, só
 * mostra o que recebeu; por isso ele serve tanto na home quanto na listagem.
 */
type CardProdutoProps = {
  produto: Produto;
};

export default function CardProduto({ produto }: CardProdutoProps) {
  const esgotado = produto.estoque === 0;

  return (
    <Link
      href={`/produtos/${produto.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      {produto.imagem_url ? (
        // <img> comum porque as imagens podem vir de qualquer site informado
        // no cadastro (o <Image> do Next exige configurar cada domínio).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={produto.imagem_url}
          alt={produto.nome}
          className="aspect-[3/2] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[3/2] items-center justify-center bg-slate-100 text-sm text-slate-400">
          Sem imagem
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs uppercase tracking-wide text-slate-500">
          {produto.categoria?.nome}
        </span>
        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700">
          {produto.nome}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-slate-900">
            {formatarPreco(produto.preco)}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              esgotado
                ? "bg-red-100 text-red-700"
                : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {esgotado ? "Esgotado" : `${produto.estoque} em estoque`}
          </span>
        </div>
      </div>
    </Link>
  );
}
