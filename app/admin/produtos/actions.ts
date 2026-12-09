"use server";

/**
 * SERVER ACTIONS do CRUD de produtos.
 *
 * "use server" no topo do arquivo transforma cada função exportada em uma
 * Server Action: uma função que roda SÓ NO SERVIDOR, mas pode ser chamada
 * direto de um formulário (<form action={...}>) ou de um Client Component,
 * sem precisarmos criar uma rota de API. O Next.js cria o "endpoint" por baixo.
 *
 * Toda Server Action é pública na prática (qualquer um poderia chamá-la),
 * então cada uma VERIFICA O LOGIN de novo, além do middleware. E o banco
 * ainda tem RLS: só "authenticated" pode inserir/alterar/excluir.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Estado devolvido ao formulário (lido pelo useActionState no FormProduto). */
export type EstadoForm = {
  mensagem?: string;
  erros?: Partial<Record<CampoProduto, string>>;
  // Valores digitados, para o formulário não "perder" o que o usuário digitou
  // quando a validação falha.
  valores?: Partial<Record<CampoProduto, string>>;
};

type CampoProduto =
  | "nome"
  | "descricao"
  | "preco"
  | "estoque"
  | "imagem_url"
  | "categoria_id";

/** Garante que existe usuário logado; se não houver, manda para /login. */
async function exigirLogin() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return supabase;
}

/**
 * VALIDAÇÃO no servidor (a validação do navegador pode ser burlada, então
 * a regra de verdade fica aqui):
 *  - nome e categoria obrigatórios;
 *  - preço obrigatório e maior que 0;
 *  - estoque obrigatório, inteiro e não negativo;
 *  - URL da imagem opcional, mas se vier precisa ser http(s).
 */
function validarProduto(formData: FormData) {
  const texto = (campo: CampoProduto) =>
    String(formData.get(campo) ?? "").trim();

  const valores = {
    nome: texto("nome"),
    descricao: texto("descricao"),
    preco: texto("preco"),
    estoque: texto("estoque"),
    imagem_url: texto("imagem_url"),
    categoria_id: texto("categoria_id"),
  };

  const erros: EstadoForm["erros"] = {};

  if (!valores.nome) erros.nome = "Informe o nome do produto.";

  // Aceita "10,50" ou "10.50".
  const preco = Number(valores.preco.replace(",", "."));
  if (!valores.preco) erros.preco = "Informe o preço.";
  else if (!Number.isFinite(preco) || preco <= 0)
    erros.preco = "O preço deve ser maior que 0.";
  else if (preco >= 100_000_000) erros.preco = "Preço muito alto.";

  const estoque = Number(valores.estoque);
  if (!valores.estoque) erros.estoque = "Informe o estoque.";
  else if (!Number.isInteger(estoque) || estoque < 0)
    erros.estoque = "O estoque deve ser um número inteiro maior ou igual a 0.";

  if (!valores.categoria_id) erros.categoria_id = "Escolha uma categoria.";

  if (valores.imagem_url && !/^https?:\/\/.+/i.test(valores.imagem_url))
    erros.imagem_url = "A URL deve começar com http:// ou https://";

  if (Object.keys(erros).length > 0) {
    return { ok: false as const, erros, valores };
  }

  return {
    ok: true as const,
    valores,
    dados: {
      nome: valores.nome,
      descricao: valores.descricao || null,
      preco: Math.round(preco * 100) / 100,
      estoque,
      imagem_url: valores.imagem_url || null,
      categoria_id: Number(valores.categoria_id),
    },
  };
}

/**
 * Depois de mudar dados, o cache das páginas geradas fica desatualizado.
 * revalidatePath avisa o Next.js para gerar essas páginas de novo na
 * próxima visita (inclusive as páginas estáticas do SSG).
 */
function revalidarPaginasDeProduto(id?: number) {
  revalidatePath("/"); // home (destaques)
  revalidatePath("/produtos"); // listagem pública
  revalidatePath("/admin/produtos"); // listagem do admin
  if (id) revalidatePath(`/produtos/${id}`); // detalhe (SSG)
}

/**
 * CRIAR produto.
 * A assinatura (estadoAnterior, formData) é a exigida pelo useActionState.
 */
export async function criarProduto(
  _estadoAnterior: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  const supabase = await exigirLogin();

  const resultado = validarProduto(formData);
  if (!resultado.ok) {
    return {
      mensagem: "Corrija os campos destacados.",
      erros: resultado.erros,
      valores: resultado.valores,
    };
  }

  const { error } = await supabase.from("produto").insert(resultado.dados);
  if (error) {
    return {
      mensagem: `Não foi possível salvar: ${error.message}`,
      valores: resultado.valores,
    };
  }

  revalidarPaginasDeProduto();
  // redirect deve ficar FORA de try/catch: ele funciona lançando um "erro"
  // especial que o Next.js intercepta para trocar de página.
  redirect("/admin/produtos");
}

/**
 * EDITAR produto.
 * O id chega como primeiro parâmetro graças ao .bind(null, id) feito na
 * página de edição; os outros dois parâmetros vêm do useActionState.
 */
export async function atualizarProduto(
  id: number,
  _estadoAnterior: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  const supabase = await exigirLogin();

  const resultado = validarProduto(formData);
  if (!resultado.ok) {
    return {
      mensagem: "Corrija os campos destacados.",
      erros: resultado.erros,
      valores: resultado.valores,
    };
  }

  const { error } = await supabase
    .from("produto")
    .update(resultado.dados)
    .eq("id", id);

  if (error) {
    return {
      mensagem: `Não foi possível salvar: ${error.message}`,
      valores: resultado.valores,
    };
  }

  revalidarPaginasDeProduto(id);
  redirect("/admin/produtos");
}

/**
 * EXCLUIR produto. Chamada pelo <BotaoExcluir /> (Client Component) depois
 * da confirmação. Devolve um objeto para o botão saber se deu certo.
 */
export async function excluirProduto(id: number): Promise<{ erro?: string }> {
  const supabase = await exigirLogin();

  const { error } = await supabase.from("produto").delete().eq("id", id);
  if (error) return { erro: `Não foi possível excluir: ${error.message}` };

  revalidarPaginasDeProduto(id);
  return {};
}
