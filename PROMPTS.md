# Prompts de IA usados no projeto

A IA (Claude Code) foi usada em quatro etapas: especificação, integração, verificação e correção. Cada prompt abaixo está com o texto exato enviado. Comandos de preparação do ambiente (clonar o repositório) foram omitidos. A URL do projeto Supabase e a chave anon foram mascaradas.

| Etapa | Prompt | Objetivo |
| --- | --- | --- |
| Especificação | [1](#prompt-1--especificação-do-sistema) | Definir stack, modelo de dados, páginas, API e componentes do sistema |
| Integração | [2](#prompt-2--integração-com-o-supabase) | Conectar o projeto ao Supabase (Auth, banco e RLS) |
| Verificação | [3](#prompt-3--verificação) | Validar build e execução após aplicar o schema |
| Correção | [4](#prompt-4--correção) | Corrigir um bug pontual no formulário de produto |

## Prompt 1 — Especificação do sistema

**Objetivo:** descrever o sistema completo antes de gerar código: stack, entidades, relacionamento, regras, páginas, API e componentes.
**Gerado:** SQL das tabelas com seed, estrutura de pastas e código comentado de cada arquivo.

```text
Crie um sistema web de loja virtual para o projeto final da disciplina de Programação Web.

STACK
- Next.js (App Router), React, TypeScript, Tailwind CSS
- Supabase: PostgreSQL (banco) + Supabase Auth (autenticação), pacote @supabase/ssr
- Credenciais no .env.local: NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY

MODELO CONCEITUAL (entidades)
- categoria
  - id: serial, PK
  - nome: text, not null, unique
- produto
  - id: serial, PK
  - nome: text, not null
  - descricao: text
  - preco: numeric(10,2), not null, maior que 0
  - estoque: int, not null, maior ou igual a 0, default 0
  - imagem_url: text, opcional
  - categoria_id: FK para categoria.id, not null, on delete restrict
  - criado_em: timestamptz, default now()
- usuário: tabela auth.users do Supabase Auth (email e senha)

RELACIONAMENTO
- categoria 1:N produto: uma categoria tem 0..N produtos, e um produto pertence a exatamente 1 categoria.

REGRA DE NEGÓCIO
- Visitante só visualiza e pesquisa produtos.
- Usuário logado é administrador e pode gerenciar produtos.

PÁGINAS E FUNCIONALIDADES
1. Layout (app/layout.tsx): cabeçalho, menu com o componente Link, opção "Entrar" ou "Sair" conforme o login, e rodapé.
2. / : produtos em destaque (Server Component buscando dados no servidor).
3. /produtos : listagem com formulário de pesquisa por nome. O termo vai pela URL (?busca=) e a página filtra lendo searchParams.
4. /produtos/[id] : detalhe do produto com rota dinâmica e SSG via generateStaticParams, pois os dados são pouco voláteis.
5. /login e /cadastro : autenticação com email e senha pelo Supabase Auth.
6. /admin/produtos : área restrita, protegida por middleware.ts, que redireciona para /login quem não estiver logado.
   - Listagem em Client Component ("use client") buscando /api/produtos com useEffect e useState, mostrando estados de carregando e de erro.
   - CRUD completo de produto com Server Actions:
     - Criar: /admin/produtos/novo
     - Editar: /admin/produtos/[id]/editar
     - Excluir: botão com confirmação
   - Validação: campos obrigatórios, preço maior que 0, estoque não negativo
   - Depois de salvar: revalidatePath e redirect

API
- app/api/produtos/route.ts: GET que lista produtos e aceita ?busca=
- app/api/produtos/[id]/route.ts: GET que busca por id
- Comentário explicando quando usar API (route.ts) e quando usar Server Actions

COMPONENTES
- Server Components por padrão
- "use client" só onde houver estado ou evento
- CardProduto reutilizável recebendo dados por props
- FormProduto reutilizável para criar e editar

ENTREGA
1. SQL das tabelas + seed (3 categorias e 6 produtos) para rodar no SQL Editor do Supabase
2. Comandos de criação e instalação do projeto
3. Estrutura de pastas
4. Código completo de cada arquivo
5. Passo a passo para configurar o Supabase e rodar o projeto

Comente o código em português, explicando os conceitos usados (Server/Client Component, props, useState, Server Action, rota dinâmica, SSG, middleware), porque vou precisar explicar o projeto ao professor.
```

## Prompt 2 — Integração com o Supabase

**Objetivo:** ligar o projeto ao Supabase já criado, com Auth, clientes de browser e servidor, middleware e RLS.
**Gerado:** `.env.local`, clientes Supabase, middleware de sessão, `supabase/schema.sql` idempotente e build corrigido.

```text
Conecte este projeto Next.js ao Supabase. O projeto já existe no Supabase.

Credenciais:
NEXT_PUBLIC_SUPABASE_URL=https://***.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_***

Faça:
1. Crie o .env.local na raiz com essas duas variáveis. Confira se o .env.local está no .gitignore.
2. Procure process.env no código. Se o código usar outros nomes de variável, ajuste para esses dois nomes.
3. Instale @supabase/supabase-js e @supabase/ssr, se faltarem.
4. Se ainda não existirem, crie os clientes Supabase de browser e de servidor, com @supabase/ssr, e o middleware de sessão.
5. Confira se login, cadastro e logout usam o Supabase Auth.
6. Gere o SQL completo em supabase/schema.sql. Ele deve criar as tabelas categoria e produto (com chave estrangeira de produto para categoria), alguns dados de exemplo e as policies de RLS: leitura pública, escrita só para usuário logado. O script precisa poder rodar mais de uma vez sem erro.
7. Rode npm run build e corrija os erros.

No final, me mostre o conteúdo do schema.sql para eu rodar no SQL Editor.
```

## Prompt 3 — Verificação

**Objetivo:** confirmar que o projeto compila e roda depois de aplicar o schema no banco.
**Gerado:** novo build de produção e servidor de desenvolvimento em execução.

```text
Rodei o schema.sql no Supabase. Rode npm run build de novo e depois npm run dev.
```

## Prompt 4 — Correção

**Objetivo:** corrigir um bug encontrado ao usar o formulário.
**Gerado:** ajuste no formulário de produto para manter a categoria selecionada após erro de validação (commit `fa573d7`).

```text
No formulário de novo produto, depois de um erro de validação, a categoria selecionada se perde. Mantenha o valor da categoria como já acontece com nome e preço.
```
