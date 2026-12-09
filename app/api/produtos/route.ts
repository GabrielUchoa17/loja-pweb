import type { NextRequest } from "next/server";
import { listarProdutos } from "@/lib/dados";

/**
 * API: GET /api/produtos  (aceita ?busca=termo)
 *
 * ---------------------------------------------------------------------------
 * QUANDO USAR API (route.ts) x QUANDO USAR SERVER ACTIONS?
 *
 * Route Handler (route.ts) = um endpoint HTTP "de verdade", com URL própria,
 * que devolve JSON. Use quando:
 *   - o dado precisa ser LIDO por código no navegador (fetch num Client
 *     Component, como a listagem do admin);
 *   - outro sistema vai consumir os dados (app de celular, outro site,
 *     integração, webhook);
 *   - você quer controlar o protocolo HTTP (métodos, status, cabeçalhos).
 *
 * Server Action ("use server") = função do servidor chamada direto por um
 * formulário ou componente React, sem criar URL. Use para MUTAÇÕES feitas
 * pela própria interface do site (criar, editar, excluir), porque:
 *   - menos código (não precisa de fetch, JSON nem rota);
 *   - integra com <form>, useActionState, revalidatePath e redirect;
 *   - o formulário funciona até sem JavaScript.
 *
 * Neste projeto: LEITURA pelo navegador -> API; ESCRITA -> Server Actions.
 * ---------------------------------------------------------------------------
 */
export async function GET(request: NextRequest) {
  const busca = request.nextUrl.searchParams.get("busca")?.trim() ?? "";

  try {
    const produtos = await listarProdutos(busca);
    return Response.json(produtos);
  } catch (erro) {
    console.error(erro);
    return Response.json(
      { erro: "Não foi possível listar os produtos." },
      { status: 500 },
    );
  }
}
