import { notFound } from "next/navigation";
import FormProduto from "@/components/FormProduto";
import { buscarProduto, listarCategorias } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { atualizarProduto } from "../../actions";

/**
 * /admin/produtos/[id]/editar — EDITAR produto (rota dinâmica).
 *
 * Busca o produto e as categorias no servidor e reaproveita o mesmo
 * FormProduto do cadastro, agora preenchido com os dados atuais.
 */
type EditarProps = {
  params: Promise<{ id: string }>;
};

export default async function EditarProdutoPage({ params }: EditarProps) {
  const { id } = await params;
  const supabase = await criarClienteServidor();

  // Promise.all executa as duas consultas AO MESMO TEMPO (mais rápido).
  const [produto, categorias] = await Promise.all([
    buscarProduto(id, supabase),
    listarCategorias(supabase),
  ]);

  if (!produto) notFound();

  // .bind(null, produto.id) "fixa" o primeiro parâmetro da Server Action.
  // Assim o formulário chama atualizarProduto(id, estado, formData) sem
  // precisar de um campo escondido com o id.
  const atualizar = atualizarProduto.bind(null, produto.id);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Editar produto</h1>
      <FormProduto
        action={atualizar}
        categorias={categorias}
        produto={produto}
        textoBotao="Salvar alterações"
      />
    </div>
  );
}
