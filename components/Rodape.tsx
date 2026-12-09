/** Rodapé do site — Server Component simples, sem estado nem eventos. */
export default function Rodape() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-500">
        Loja PWeb — Projeto final de Programação Web · Next.js + Supabase
      </div>
    </footer>
  );
}
