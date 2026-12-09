import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cliente Supabase para o SERVIDOR com a sessão do usuário logado.
 *
 * Lê os cookies da requisição para descobrir quem está logado; assim o banco
 * aplica as regras de segurança (RLS) do papel "authenticated". É usado nas
 * Server Actions (criar/editar/excluir) e nas páginas da área /admin.
 *
 * Atenção: chamar cookies() torna a página DINÂMICA (renderizada a cada
 * requisição). Por isso as páginas públicas usam o cliente de
 * lib/supabase/publico.ts, que não lê cookies.
 */
export async function criarClienteServidor() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesParaSalvar) {
          try {
            cookiesParaSalvar.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components não podem gravar cookies (só Server Actions e
            // Route Handlers podem). Não tem problema: o middleware.ts já
            // renova a sessão a cada requisição para /admin.
          }
        },
      },
    },
  );
}
