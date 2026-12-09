import { createClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase PÚBLICO (sem sessão, sem cookies).
 *
 * Usado para LEITURAS públicas: home, listagem, detalhe e API. Como não lê
 * cookies, o Next.js consegue gerar essas páginas de forma ESTÁTICA (no build,
 * por exemplo no generateStaticParams), o que é mais rápido para o visitante.
 * Ele acessa o banco com o papel "anon", que só tem permissão de leitura (RLS).
 */
export function criarClientePublico() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
