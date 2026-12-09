"use client";

/**
 * Botão de excluir com CONFIRMAÇÃO — Client Component (tem evento onClick).
 *
 * Fluxo: clique -> confirm() do navegador -> chama a Server Action
 * excluirProduto -> se deu certo, avisa o componente pai pela prop
 * `aoExcluir`, que remove o item da lista na tela.
 *
 * useTransition: marca a chamada como "em andamento" (pendente = true),
 * para mostrar "Excluindo..." e desabilitar o botão.
 */

import { useTransition } from "react";
import { excluirProduto } from "@/app/admin/produtos/actions";

type BotaoExcluirProps = {
  id: number;
  nome: string;
  aoExcluir: (id: number) => void; // função recebida por props (callback)
};

export default function BotaoExcluir({ id, nome, aoExcluir }: BotaoExcluirProps) {
  const [pendente, iniciarTransicao] = useTransition();

  function confirmarExclusao() {
    if (!confirm(`Tem certeza que deseja excluir "${nome}"?`)) return;

    iniciarTransicao(async () => {
      const resultado = await excluirProduto(id);
      if (resultado.erro) alert(resultado.erro);
      else aoExcluir(id);
    });
  }

  return (
    <button
      onClick={confirmarExclusao}
      disabled={pendente}
      className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {pendente ? "Excluindo..." : "Excluir"}
    </button>
  );
}
