import FormProduto from "@/components/FormProduto";
import { listarCategorias } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { criarProduto } from "../actions";

/**
 * /admin/produtos/novo — CRIAR produto.
 *
 * Server Component: busca as categorias no servidor e entrega ao FormProduto
 * por props, junto com a Server Action `criarProduto`.
 */
export default async function NovoProdutoPage() {
  // Cliente com a sessão do usuário (lê cookies -> página sempre dinâmica).
  const supabase = await criarClienteServidor();
  const categorias = await listarCategorias(supabase);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Novo produto</h1>
      <FormProduto
        action={criarProduto}
        categorias={categorias}
        textoBotao="Cadastrar"
      />
    </div>
  );
}
