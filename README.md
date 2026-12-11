# Loja PWeb

Loja virtual feita para o projeto final da disciplina de **Programação Web**.

- **Visitante:** vê e pesquisa produtos.
- **Usuário logado (administrador):** cadastra, edita e exclui produtos.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Estilo | Tailwind CSS v4 |
| Banco de dados | Supabase (PostgreSQL) |
| Autenticação | Supabase Auth (email e senha), pacote `@supabase/ssr` |

## Modelo de dados

```
categoria (1) ───────< (N) produto
  id   serial PK            id            serial PK
  nome text unique          nome          text not null
                            descricao     text
                            preco         numeric(10,2) > 0
                            estoque       int >= 0, default 0
                            imagem_url    text
                            categoria_id  FK -> categoria.id (on delete restrict)
                            criado_em     timestamptz default now()

usuário -> tabela auth.users do Supabase Auth
```

Uma categoria tem de 0 a N produtos, e cada produto pertence a exatamente 1 categoria (`categoria_id not null`).
O `on delete restrict` impede apagar uma categoria que ainda tenha produtos.

## Estrutura de pastas

```
loja-pweb/
├── app/
│   ├── layout.tsx                  # Layout raiz: cabeçalho, menu, rodapé
│   ├── page.tsx                    # /  -> produtos em destaque (Server Component)
│   ├── globals.css                 # Tailwind
│   ├── not-found.tsx               # Página 404
│   ├── produtos/
│   │   ├── page.tsx                # /produtos?busca=  -> listagem + pesquisa
│   │   └── [id]/page.tsx           # /produtos/:id -> detalhe (rota dinâmica + SSG)
│   ├── login/page.tsx              # /login
│   ├── cadastro/page.tsx           # /cadastro
│   ├── admin/produtos/
│   │   ├── page.tsx                # /admin/produtos -> listagem (área restrita)
│   │   ├── actions.ts              # Server Actions: criar, atualizar, excluir
│   │   ├── novo/page.tsx           # /admin/produtos/novo
│   │   └── [id]/editar/page.tsx    # /admin/produtos/:id/editar
│   └── api/produtos/
│       ├── route.ts                # GET /api/produtos?busca=
│       └── [id]/route.ts           # GET /api/produtos/:id
├── components/
│   ├── Cabecalho.tsx               # Server: menu com <Link>
│   ├── BotaoAuth.tsx               # Client: "Entrar" / "Sair"
│   ├── Rodape.tsx                  # Server
│   ├── CardProduto.tsx             # Server: card reutilizável (props)
│   ├── FormProduto.tsx             # Client: formulário reutilizável (criar/editar)
│   ├── ListaProdutosAdmin.tsx      # Client: fetch na API com useEffect/useState
│   ├── BotaoExcluir.tsx            # Client: exclusão com confirmação
│   └── FormAuth.tsx                # Client: login e cadastro
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Cliente do navegador
│   │   ├── server.ts               # Cliente do servidor (com a sessão do usuário)
│   │   └── publico.ts              # Cliente público, sem cookies (páginas estáticas)
│   ├── dados.ts                    # Consultas ao banco reaproveitadas
│   ├── tipos.ts                    # Tipos Produto e Categoria
│   └── formatar.ts                 # Formatação de preço (R$)
├── supabase/schema.sql             # Tabelas, segurança (RLS) e seed
├── middleware.ts                   # Protege /admin (redireciona para /login)
├── .env.example                    # Modelo do .env.local
└── next.config.ts
```

## Comandos de criação do projeto

Estes são os comandos que geraram o projeto (não é preciso repetir):

```bash
npx create-next-app@latest loja-pweb --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm
cd loja-pweb
npm install @supabase/supabase-js @supabase/ssr
```

## Passo a passo para rodar

### 1. Criar o projeto no Supabase

1. Acesse <https://supabase.com>, faça login e clique em **New project**.
2. Escolha um nome e uma senha para o banco e aguarde a criação, que leva cerca de 2 minutos.

### 2. Criar as tabelas e os dados iniciais

1. No painel do projeto, abra **SQL Editor** e depois **New query**.
2. Cole todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
3. Em **Table Editor**, confira que as tabelas `categoria` (3 linhas) e `produto` (6 linhas) foram criadas.

### 3. Configurar a autenticação

Em **Authentication → Sign In / Providers → Email**:

- deixe o provedor **Email** habilitado;
- para testar sem precisar confirmar o email, **desative "Confirm email"**. Com ela ativa, o usuário precisa clicar no link do email antes de entrar.

### 4. Configurar as variáveis de ambiente

1. Em **Project Settings → API** (ou **Data API**), copie a **Project URL** e a chave **anon** (ou **publishable**).
2. Na raiz do projeto, copie `.env.example` para `.env.local` e preencha os dois valores:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave
```

> O `.env.local` está no `.gitignore` e não vai para o GitHub.

### 5. Instalar e rodar

```bash
npm install
npm run dev
```

Abra <http://localhost:3000>. Para gerenciar os produtos:

1. Vá em **/cadastro**, crie uma conta e você será levado ao painel.
2. Se a confirmação de email estiver ativa, confirme pelo email e entre em **/login**.

### Build de produção (opcional)

```bash
npm run build
npm start
```

O build precisa do banco configurado, porque o `generateStaticParams` consulta os ids dos produtos para gerar as páginas de detalhe.

## Rotas

| Rota | Tipo | Acesso | O que faz |
| --- | --- | --- | --- |
| `/` | Estática | Público | Produtos em destaque (os 4 mais recentes) |
| `/produtos?busca=` | Dinâmica | Público | Listagem com pesquisa por nome |
| `/produtos/[id]` | SSG | Público | Detalhe do produto |
| `/login`, `/cadastro` | Estática | Público | Autenticação |
| `/admin/produtos` | — | Logado | Listagem com editar e excluir |
| `/admin/produtos/novo` | Dinâmica | Logado | Cadastro de produto |
| `/admin/produtos/[id]/editar` | Dinâmica | Logado | Edição de produto |
| `GET /api/produtos?busca=` | API | Público | JSON com a lista de produtos |
| `GET /api/produtos/[id]` | API | Público | JSON com um produto (400 ou 404 se inválido) |

## Conceitos usados (resumo para a apresentação)

- **Server Component** (padrão no App Router): roda no servidor e pode ser `async` para buscar dados com `await`. O navegador recebe só o HTML. Exemplos: `app/page.tsx` e `CardProduto`.
- **Client Component** (`"use client"`): roda no navegador. Só é usado onde há estado ou evento: `BotaoAuth`, `FormAuth`, `FormProduto`, `ListaProdutosAdmin` e `BotaoExcluir`.
- **Props**: dados passados de um componente pai para um filho, como em `<CardProduto produto={p} />`. Funções também podem ser passadas por props, como o `aoExcluir` do `BotaoExcluir`.
- **useState / useEffect**: em `ListaProdutosAdmin`, o `useEffect` faz o `fetch('/api/produtos')` quando a tela abre. O `useState` guarda a lista e os estados de *carregando* e *erro*.
- **Server Action** (`"use server"`): uma função do servidor chamada direto pelo `<form action={...}>`. Ela valida os dados, grava no banco, chama `revalidatePath` para atualizar o cache das páginas e faz `redirect`. Fica em `app/admin/produtos/actions.ts`.
- **useActionState**: liga o formulário à Server Action e mostra os erros de validação que ela devolve.
- **Rota dinâmica**: a pasta `[id]` vira um parâmetro da URL (`/produtos/3` → `params.id = "3"`).
- **SSG + generateStaticParams**: no build, o Next gera um HTML estático para cada produto. Produtos novos são gerados na primeira visita (`dynamicParams = true`), e as edições atualizam a página via `revalidatePath`.
- **searchParams**: `/produtos?busca=fone`. A busca fica na URL e a página filtra no servidor.
- **Middleware**: roda antes de qualquer rota `/admin`. Se o usuário não estiver logado, redireciona para `/login`.
- **API (route.ts) x Server Actions**: a API serve para leituras feitas pelo navegador ou por outros sistemas. As Server Actions servem para as mutações feitas pelos formulários do site. A explicação completa está no comentário de `app/api/produtos/route.ts`.
- **Segurança em camadas**: o middleware protege as páginas, cada Server Action confere o login de novo, e o banco tem **RLS** (Row Level Security): o papel `anon` só lê, e só `authenticated` pode escrever.

## Observações sobre o Next.js 16

- **`middleware.ts`**: no Next 16, este arquivo foi renomeado para `proxy.ts`. O nome antigo ainda funciona, mas o build mostra o aviso *"The middleware file convention is deprecated"*. Mantivemos `middleware.ts` porque é o nome pedido no enunciado. Para migrar: `npx @next/codemod@latest middleware-to-proxy .`
- **Cache**: o template do Next 16 vem com `cacheComponents: true` (o modelo novo, com `"use cache"`). Deixamos essa opção desligada para usar o modelo clássico (SSG com `generateStaticParams` + `revalidatePath`), que é o conteúdo da disciplina.
- **Entrar/Sair no navegador**: o botão verifica o login no lado do cliente. Se o layout lesse cookies no servidor, todas as páginas virariam dinâmicas e o detalhe do produto perderia o SSG.

## Uso de IA

A IA (Claude Code) ajudou na especificação, na integração com o Supabase, na verificação do build e na correção de um bug. Os prompts usados, com o texto exato, estão em [PROMPTS.md](PROMPTS.md).
