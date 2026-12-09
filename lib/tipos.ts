/**
 * Tipos TypeScript que espelham as tabelas do banco.
 * Eles documentam o formato dos dados e permitem que o editor avise erros
 * (ex.: acessar produto.precco em vez de produto.preco).
 */

export type Categoria = {
  id: number;
  nome: string;
};

export type Produto = {
  id: number;
  nome: string;
  descricao: string | null;
  preco: number;
  estoque: number;
  imagem_url: string | null;
  categoria_id: number;
  criado_em: string;
  // Vem do JOIN com a tabela categoria (relacionamento N:1).
  categoria: { nome: string } | null;
};
