"use client";

/**
 * Formulário de LOGIN e CADASTRO (um componente só, controlado pela prop `modo`).
 *
 * É Client Component porque:
 *  - guarda estados (erro, mensagem, enviando) com useState;
 *  - trata o evento onSubmit;
 *  - usa o cliente Supabase do navegador, que grava a sessão em cookies.
 *    Com o cookie gravado, o middleware passa a liberar o acesso ao /admin.
 */

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

type FormAuthProps = {
  modo: "login" | "cadastro";
};

export default function FormAuth({ modo }: FormAuthProps) {
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const router = useRouter();

  const ehLogin = modo === "login";

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // impede o recarregamento padrão do formulário
    setErro(null);
    setMensagem(null);

    const dados = new FormData(evento.currentTarget);
    const email = String(dados.get("email") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");

    if (!email || !senha) {
      setErro("Preencha email e senha.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setEnviando(true);
    const supabase = criarClienteNavegador();

    if (ehLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });
      if (error) {
        setErro("Email ou senha inválidos.");
        setEnviando(false);
        return;
      }
      router.push("/admin/produtos");
      router.refresh();
      return;
    }

    // Cadastro
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
    });
    setEnviando(false);

    if (error) {
      setErro(error.message);
      return;
    }

    if (data.session) {
      // Projeto sem confirmação de email: o usuário já fica logado.
      router.push("/admin/produtos");
      router.refresh();
    } else {
      // Projeto com confirmação de email ativada no Supabase.
      setMensagem(
        "Cadastro realizado! Confirme pelo link enviado ao seu email e depois faça login.",
      );
    }
  }

  return (
    <form
      onSubmit={enviar}
      className="mx-auto w-full max-w-sm space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h1 className="text-2xl font-bold">{ehLogin ? "Entrar" : "Criar conta"}</h1>

      {erro && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>
      )}
      {mensagem && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {mensagem}
        </p>
      )}

      <div>
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="senha" className="text-sm font-medium">
          Senha
        </label>
        <input
          id="senha"
          name="senha"
          type="password"
          autoComplete={ehLogin ? "current-password" : "new-password"}
          required
          minLength={6}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-md bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {enviando ? "Aguarde..." : ehLogin ? "Entrar" : "Cadastrar"}
      </button>

      <p className="text-center text-sm text-slate-600">
        {ehLogin ? (
          <>
            Não tem conta?{" "}
            <Link href="/cadastro" className="text-indigo-700 underline">
              Cadastre-se
            </Link>
          </>
        ) : (
          <>
            Já tem conta?{" "}
            <Link href="/login" className="text-indigo-700 underline">
              Entrar
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
