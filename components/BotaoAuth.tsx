"use client";

/**
 * Botão "Entrar" / "Sair" — CLIENT COMPONENT.
 *
 * Precisa de "use client" porque tem:
 *  - ESTADO (useState): guarda o email do usuário logado;
 *  - EFEITO (useEffect): consulta a sessão quando o componente aparece na tela
 *    e "escuta" mudanças de login/logout;
 *  - EVENTO (onClick): o clique em "Sair".
 *
 * Por que não ler o login no servidor, dentro do layout? Ler cookies no layout
 * deixaria TODAS as páginas dinâmicas e o detalhe do produto perderia o SSG.
 * Verificando no navegador, as páginas públicas continuam estáticas.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function BotaoAuth() {
  // useState devolve [valorAtual, funçãoParaAlterar]. Ao chamar a função,
  // o React desenha o componente de novo com o valor novo.
  const [email, setEmail] = useState<string | null>(null);
  const [carregado, setCarregado] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = criarClienteNavegador();

    // 1) Descobre se já existe alguém logado.
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
      setCarregado(true);
    });

    // 2) Fica ouvindo login/logout (ex.: depois de entrar em /login).
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      setEmail(sessao?.user.email ?? null);
      setCarregado(true);
    });

    // Função de limpeza: roda quando o componente sai da tela.
    return () => data.subscription.unsubscribe();
  }, []); // [] = executa o efeito só uma vez, ao montar o componente

  async function sair() {
    await criarClienteNavegador().auth.signOut();
    router.push("/");
    router.refresh(); // pede ao servidor para redesenhar a página atual
  }

  // Enquanto não sabemos se há login, mostramos um espaço vazio
  // (evita "piscar" Entrar -> Sair).
  if (!carregado) return <span className="inline-block w-16" />;

  if (email) {
    return (
      <span className="flex items-center gap-3">
        <span className="hidden text-slate-500 sm:inline">{email}</span>
        <button
          onClick={sair}
          className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
        >
          Sair
        </button>
      </span>
    );
  }

  return (
    <Link
      href="/login"
      className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
    >
      Entrar
    </Link>
  );
}
