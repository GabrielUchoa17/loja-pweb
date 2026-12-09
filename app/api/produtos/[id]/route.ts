import type { NextRequest } from "next/server";
import { buscarProduto } from "@/lib/dados";

/**
 * API: GET /api/produtos/[id]  — busca um produto pelo id.
 *
 * [id] é um segmento dinâmico, igual às páginas: /api/produtos/3 entrega
 * params = { id: "3" }. Respostas:
 *   200 -> JSON do produto
 *   400 -> id não é um número
 *   404 -> produto não existe
 *   500 -> erro no banco
 *
 * (Veja em app/api/produtos/route.ts quando usar API x Server Actions.)
 */
type Contexto = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, { params }: Contexto) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return Response.json({ erro: "Id inválido." }, { status: 400 });
  }

  try {
    const produto = await buscarProduto(id);
    if (!produto) {
      return Response.json({ erro: "Produto não encontrado." }, { status: 404 });
    }
    return Response.json(produto);
  } catch (erro) {
    console.error(erro);
    return Response.json(
      { erro: "Não foi possível buscar o produto." },
      { status: 500 },
    );
  }
}
