import { createBrowserClient } from "@supabase/ssr";

/**
 * Cliente Supabase para o NAVEGADOR (usado em Client Components).
 *
 * Ele guarda a sessão do usuário em cookies, por isso o middleware e o
 * servidor conseguem saber quem está logado. Usamos este cliente no login,
 * no cadastro e no botão Entrar/Sair.
 */
export function criarClienteNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
