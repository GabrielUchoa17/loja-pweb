import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * MIDDLEWARE
 *
 * O middleware roda ANTES da página ser renderizada, a cada requisição que
 * casa com o `matcher` lá embaixo (aqui: tudo que começa com /admin).
 * Ele funciona como um "porteiro":
 *   1. lê os cookies de sessão do Supabase e confere quem é o usuário;
 *   2. se NÃO houver usuário logado, redireciona para /login;
 *   3. se houver, deixa a requisição seguir (e renova a sessão se preciso).
 *
 * Observação: no Next.js 16 este arquivo foi renomeado para "proxy.ts"
 * (middleware.ts ainda funciona, mas aparece um aviso de "deprecated").
 * Mantivemos o nome middleware.ts porque é o pedido no enunciado; para
 * migrar, basta rodar: npx @next/codemod@latest middleware-to-proxy .
 */
export async function middleware(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        // Se o Supabase renovar o token, gravamos os cookies novos na
        // requisição (para a página atual) e na resposta (para o navegador).
        setAll(cookiesParaSalvar, cabecalhos) {
          cookiesParaSalvar.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          resposta = NextResponse.next({ request });
          cookiesParaSalvar.forEach(({ name, value, options }) =>
            resposta.cookies.set(name, value, options),
          );
          Object.entries(cabecalhos ?? {}).forEach(([chave, valor]) =>
            resposta.headers.set(chave, valor),
          );
        },
      },
    },
  );

  // getUser() valida o token no servidor do Supabase (mais seguro que
  // apenas ler o cookie, que poderia ter sido forjado).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const urlLogin = request.nextUrl.clone();
    urlLogin.pathname = "/login";
    urlLogin.search = "";
    return NextResponse.redirect(urlLogin);
  }

  return resposta;
}

// Só executa o middleware nas rotas da área restrita.
export const config = {
  matcher: ["/admin/:path*"],
};
