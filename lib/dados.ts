import type { SupabaseClient } from "@supabase/supabase-js";
import { criarClientePublico } from "@/lib/supabase/publico";
import type { Categoria, Produto } from "@/lib/tipos";

/**
 * Camada de acesso a dados: todas as consultas ao banco ficam aqui e são
 * reaproveitadas pelas páginas (Server Components) e pela API (route.ts).
 *
 * Cada função recebe o cliente Supabase como parâmetro opcional:
 *  - por padrão usa o cliente PÚBLICO (páginas estáticas e API);
 *  - a área /admin passa o cliente do SERVIDOR (com a sessão do usuário).
 */

// "categoria(nome)" faz o JOIN produto -> categoria pela chave estrangeira
// categoria_id e traz o nome da categoria junto com cada produto.
const COLUNAS_PRODUTO =
  "id, nome, descricao, preco, estoque, imagem_url, categoria_id, criado_em, categoria(nome)";

/** Lista produtos em ordem alfabética, filtrando pelo nome se houver busca. */
export async function listarProdutos(
  busca = "",
  supabase: SupabaseClient = criarClientePublico(),
): Promise<Produto[]> {
  let consulta = supabase
    .from("produto")
    .select(COLUNAS_PRODUTO)
    .order("nome");

  if (busca) {
    // ilike = LIKE sem diferenciar maiúsculas/minúsculas; % = qualquer texto.
    consulta = consulta.ilike("nome", `%${busca}%`);
  }

  const { data, error } = await consulta;
  if (error) throw new Error(`Erro ao listar produtos: ${error.message}`);
  return data as unknown as Produto[];
}

/** Produtos em destaque da página inicial: os 4 cadastrados mais recentemente. */
export async function listarDestaques(
  supabase: SupabaseClient = criarClientePublico(),
): Promise<Produto[]> {
  const { data, error } = await supabase
    .from("produto")
    .select(COLUNAS_PRODUTO)
    .order("criado_em", { ascending: false })
    .limit(4);

  if (error) throw new Error(`Erro ao listar destaques: ${error.message}`);
  return data as unknown as Produto[];
}

/** Busca 1 produto pelo id. Retorna null se o id for inválido ou não existir. */
export async function buscarProduto(
  id: string | number,
  supabase: SupabaseClient = criarClientePublico(),
): Promise<Produto | null> {
  // Aceita só números inteiros positivos (evita consultas com lixo na URL).
  if (!/^\d+$/.test(String(id))) return null;

  const { data, error } = await supabase
    .from("produto")
    .select(COLUNAS_PRODUTO)
    .eq("id", Number(id))
    .maybeSingle(); // retorna null em vez de erro quando não encontra

  if (error) throw new Error(`Erro ao buscar produto: ${error.message}`);
  return data as unknown as Produto | null;
}

/** Lista só os ids, usado pelo generateStaticParams (SSG). */
export async function listarIdsProdutos(): Promise<number[]> {
  const { data, error } = await criarClientePublico()
    .from("produto")
    .select("id");

  if (error) throw new Error(`Erro ao listar ids: ${error.message}`);
  return data.map((linha) => linha.id as number);
}

/** Lista as categorias (para o <select> do formulário de produto). */
export async function listarCategorias(
  supabase: SupabaseClient = criarClientePublico(),
): Promise<Categoria[]> {
  const { data, error } = await supabase
    .from("categoria")
    .select("id, nome")
    .order("nome");

  if (error) throw new Error(`Erro ao listar categorias: ${error.message}`);
  return data as Categoria[];
}
