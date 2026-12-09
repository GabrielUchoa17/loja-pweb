import Link from "next/link";

/** Página 404: exibida quando uma rota não existe ou quando chamamos notFound(). */
export default function NaoEncontrado() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <p className="mt-2 text-slate-600">
        O endereço acessado não existe ou o produto foi removido.
      </p>
      <Link
        href="/produtos"
        className="mt-6 inline-block text-indigo-700 underline"
      >
        Ver produtos
      </Link>
    </div>
  );
}
