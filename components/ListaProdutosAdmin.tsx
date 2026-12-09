"use client";

/**
 * Listagem de produtos do ADMIN — Client Component.
 *
 * Aqui os dados são buscados NO NAVEGADOR (e não no servidor), chamando a
 * nossa API /api/produtos com fetch. Para isso usamos:
 *  - useState: guarda a lista, o "carregando" e a mensagem de erro;
 *  - useEffect: executa a busca depois que o componente aparece na tela.
 *
 * Toda vez que um estado muda (setProdutos, setCarregando...), o React
 * redesenha o componente com os valores novos.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import BotaoExcluir from "@/components/BotaoExcluir";
import { formatarPreco } from "@/lib/formatar";
import type { Produto } from "@/lib/tipos";

export default function ListaProdutosAdmin() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  // Mudar este número dispara o useEffect de novo ("Tentar novamente").
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    // AbortController cancela a requisição se o componente sair da tela.
    const controle = new AbortController();

    fetch("/api/produtos", { signal: controle.signal, cache: "no-store" })
      .then(async (resposta) => {
        if (!resposta.ok) throw new Error(`Erro ${resposta.status} ao carregar.`);
        return (await resposta.json()) as Produto[];
      })
      .then((dados) => {
        setProdutos(dados);
        setErro(null);
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setErro(e.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) setCarregando(false);
      });

    return () => controle.abort();
  }, [tentativa]); // roda ao montar e sempre que `tentativa` mudar

  function tentarNovamente() {
    setCarregando(true);
    setErro(null);
    setTentativa((t) => t + 1);
  }

  // Remove da lista na tela o produto que acabou de ser excluído.
  function removerDaLista(id: number) {
    setProdutos((lista) => lista.filter((p) => p.id !== id));
  }

  // ----- Estado: CARREGANDO -----
  if (carregando) {
    return <p className="text-slate-500">Carregando produtos...</p>;
  }

  // ----- Estado: ERRO -----
  if (erro) {
    return (
      <div className="rounded-md bg-red-50 p-4 text-red-700">
        <p>Não foi possível carregar os produtos: {erro}</p>
        <button onClick={tentarNovamente} className="mt-2 underline">
          Tentar novamente
        </button>
      </div>
    );
  }

  // ----- Estado: LISTA VAZIA -----
  if (produtos.length === 0) {
    return <p className="text-slate-500">Nenhum produto cadastrado.</p>;
  }

  // ----- Estado: SUCESSO -----
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Nome</th>
            <th className="px-4 py-3">Categoria</th>
            <th className="px-4 py-3">Preço</th>
            <th className="px-4 py-3">Estoque</th>
            <th className="px-4 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {/* key ajuda o React a identificar cada linha ao atualizar a lista */}
          {produtos.map((produto) => (
            <tr key={produto.id} className="border-t border-slate-100">
              <td className="px-4 py-3 font-medium">{produto.nome}</td>
              <td className="px-4 py-3">{produto.categoria?.nome}</td>
              <td className="px-4 py-3">{formatarPreco(produto.preco)}</td>
              <td className="px-4 py-3">{produto.estoque}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/admin/produtos/${produto.id}/editar`}
                    className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-100"
                  >
                    Editar
                  </Link>
                  <BotaoExcluir
                    id={produto.id}
                    nome={produto.nome}
                    aoExcluir={removerDaLista}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
