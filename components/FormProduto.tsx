"use client";

/**
 * Formulário REUTILIZÁVEL de produto (serve para CRIAR e para EDITAR).
 *
 * É Client Component porque usa o hook useActionState, que guarda o estado
 * devolvido pela Server Action (mensagens de erro) e informa se o envio
 * está em andamento (para desabilitar o botão).
 *
 * Como ele é reaproveitado? Pelas PROPS:
 *  - `action`: qual Server Action executar (criarProduto ou atualizarProduto);
 *  - `produto`: os dados atuais (só na edição) para preencher os campos;
 *  - `categorias`: opções do <select>;
 *  - `textoBotao`: "Cadastrar" ou "Salvar alterações".
 */

import { useActionState } from "react";
import Link from "next/link";
import type { EstadoForm } from "@/app/admin/produtos/actions";
import type { Categoria, Produto } from "@/lib/tipos";

type FormProdutoProps = {
  action: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  categorias: Categoria[];
  produto?: Produto;
  textoBotao: string;
};

export default function FormProduto({
  action,
  categorias,
  produto,
  textoBotao,
}: FormProdutoProps) {
  // estado    -> o que a Server Action devolveu por último (erros etc.)
  // acaoForm  -> função que colocamos no <form action={...}>
  // enviando  -> true enquanto a Server Action está rodando
  const [estado, acaoForm, enviando] = useActionState(action, {});

  // Valor inicial de cada campo: o que o usuário digitou (se a validação
  // falhou) ou o valor salvo do produto (na edição) ou vazio (no cadastro).
  const valor = (
    campo: keyof NonNullable<EstadoForm["valores"]>,
    padrao = "",
  ) => {
    if (estado.valores) return estado.valores[campo] ?? "";
    const salvo = produto?.[campo];
    return salvo != null ? String(salvo) : padrao;
  };

  const erro = (campo: keyof NonNullable<EstadoForm["erros"]>) =>
    estado.erros?.[campo] ? (
      <p className="mt-1 text-sm text-red-600">{estado.erros[campo]}</p>
    ) : null;

  const classeCampo =
    "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

  return (
    // noValidate desliga a validação do navegador para que as mensagens
    // venham da validação feita no servidor (a Server Action).
    <form action={acaoForm} noValidate className="max-w-xl space-y-4">
      {estado.mensagem && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {estado.mensagem}
        </p>
      )}

      <div>
        <label htmlFor="nome" className="text-sm font-medium">
          Nome *
        </label>
        <input
          id="nome"
          name="nome"
          defaultValue={valor("nome")}
          className={classeCampo}
        />
        {erro("nome")}
      </div>

      <div>
        <label htmlFor="descricao" className="text-sm font-medium">
          Descrição
        </label>
        <textarea
          id="descricao"
          name="descricao"
          rows={3}
          defaultValue={valor("descricao")}
          className={classeCampo}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="preco" className="text-sm font-medium">
            Preço (R$) *
          </label>
          <input
            id="preco"
            name="preco"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={valor("preco")}
            className={classeCampo}
          />
          {erro("preco")}
        </div>

        <div>
          <label htmlFor="estoque" className="text-sm font-medium">
            Estoque *
          </label>
          <input
            id="estoque"
            name="estoque"
            type="number"
            step="1"
            min="0"
            defaultValue={valor("estoque", "0")}
            className={classeCampo}
          />
          {erro("estoque")}
        </div>
      </div>

      <div>
        <label htmlFor="categoria_id" className="text-sm font-medium">
          Categoria *
        </label>
        {/*
          Depois de cada envio, o React reseta o formulário e cada campo volta
          ao seu defaultValue. Nos <input> o React atualiza o defaultValue a
          cada render, mas no <select> ele só é aplicado quando o elemento é
          MONTADO. Por isso usamos key: quando a categoria a restaurar muda, a
          key muda, o React recria o <select> e a opção certa volta a ser a
          padrão (sem isso, voltaria para "Selecione..." após um erro).
        */}
        <select
          key={valor("categoria_id")}
          id="categoria_id"
          name="categoria_id"
          defaultValue={valor("categoria_id")}
          className={classeCampo}
        >
          <option value="">Selecione...</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nome}
            </option>
          ))}
        </select>
        {erro("categoria_id")}
      </div>

      <div>
        <label htmlFor="imagem_url" className="text-sm font-medium">
          URL da imagem
        </label>
        <input
          id="imagem_url"
          name="imagem_url"
          type="url"
          placeholder="https://..."
          defaultValue={valor("imagem_url")}
          className={classeCampo}
        />
        {erro("imagem_url")}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {enviando ? "Salvando..." : textoBotao}
        </button>
        <Link
          href="/admin/produtos"
          className="rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
