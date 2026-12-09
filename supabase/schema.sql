-- =====================================================================
-- Loja PWeb - Script do banco de dados (PostgreSQL / Supabase)
--
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- Ele é IDEMPOTENTE: pode ser executado várias vezes sem erro e sem
-- apagar dados (só cria o que ainda não existe).
--
-- Para recriar tudo do zero (APAGA os dados), rode antes:
--   drop table if exists public.produto, public.categoria;
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- TABELAS
-- ---------------------------------------------------------------------

-- Categoria: lado "1" do relacionamento 1:N
create table if not exists public.categoria (
  id   serial primary key,
  nome text   not null unique
);

-- Produto: lado "N" do relacionamento (cada produto tem exatamente 1 categoria)
create table if not exists public.produto (
  id           serial        primary key,
  nome         text          not null,
  descricao    text,
  preco        numeric(10,2) not null check (preco > 0),
  estoque      int           not null default 0 check (estoque >= 0),
  imagem_url   text,
  -- Chave estrangeira obrigatória: todo produto pertence a 1 categoria.
  -- on delete restrict: não deixa apagar uma categoria que ainda tem produtos.
  categoria_id int           not null references public.categoria (id) on delete restrict,
  criado_em    timestamptz   default now()
);

-- Índice na chave estrangeira: acelera o join produto -> categoria.
create index if not exists produto_categoria_id_idx on public.produto (categoria_id);

-- ---------------------------------------------------------------------
-- SEGURANÇA: Row Level Security (RLS)
-- A chave publishable/anon fica exposta no navegador, então as regras de
-- acesso precisam estar no BANCO:
--   * leitura pública (visitante = papel "anon");
--   * escrita (insert/update/delete) só para usuário logado ("authenticated").
-- ---------------------------------------------------------------------

alter table public.categoria enable row level security;
alter table public.produto   enable row level security;

-- "drop policy if exists" + "create policy" permite rodar o script de novo.
drop policy if exists "categoria: leitura pública" on public.categoria;
create policy "categoria: leitura pública"
  on public.categoria for select
  to anon, authenticated
  using (true);

drop policy if exists "categoria: escrita só logado" on public.categoria;
create policy "categoria: escrita só logado"
  on public.categoria for all
  to authenticated
  using (true) with check (true);

drop policy if exists "produto: leitura pública" on public.produto;
create policy "produto: leitura pública"
  on public.produto for select
  to anon, authenticated
  using (true);

drop policy if exists "produto: escrita só logado" on public.produto;
create policy "produto: escrita só logado"
  on public.produto for all
  to authenticated
  using (true) with check (true);

-- Permissões de tabela para os papéis da API (o RLS acima filtra por cima).
grant select on public.categoria, public.produto to anon, authenticated;
grant insert, update, delete on public.categoria, public.produto to authenticated;
grant usage, select on sequence public.categoria_id_seq, public.produto_id_seq to authenticated;

-- ---------------------------------------------------------------------
-- DADOS DE EXEMPLO: 3 categorias e 6 produtos
-- ---------------------------------------------------------------------

-- "on conflict do nothing": se a categoria já existe (nome é unique), ignora.
insert into public.categoria (nome) values
  ('Eletrônicos'),
  ('Livros'),
  ('Roupas')
on conflict (nome) do nothing;

-- Busca o id da categoria pelo nome (join) e só insere o produto se ainda
-- não existir um produto com o mesmo nome (where not exists).
insert into public.produto (nome, descricao, preco, estoque, imagem_url, categoria_id)
select v.nome, v.descricao, v.preco, v.estoque, v.imagem_url, c.id
from (values
  ('Fone de Ouvido Bluetooth',
   'Fone sem fio com cancelamento de ruído e bateria para até 30 horas.',
   199.90, 25, 'https://placehold.co/600x400/png?text=Fone+Bluetooth', 'Eletrônicos'),
  ('Smartwatch Fit',
   'Relógio inteligente com monitor cardíaco, GPS e resistência à água.',
   349.00, 10, 'https://placehold.co/600x400/png?text=Smartwatch', 'Eletrônicos'),
  ('Código Limpo',
   'Livro clássico sobre boas práticas para escrever código legível.',
   89.90, 40, 'https://placehold.co/600x400/png?text=Codigo+Limpo', 'Livros'),
  ('O Programador Pragmático',
   'Dicas práticas para evoluir na carreira de desenvolvimento de software.',
   99.50, 15, 'https://placehold.co/600x400/png?text=Programador+Pragmatico', 'Livros'),
  ('Camiseta Dev',
   'Camiseta 100% algodão com estampa "Hello, World!".',
   59.90, 50, 'https://placehold.co/600x400/png?text=Camiseta+Dev', 'Roupas'),
  ('Moletom com Capuz',
   'Moletom flanelado, ideal para codar no frio.',
   149.90, 0, 'https://placehold.co/600x400/png?text=Moletom', 'Roupas')
) as v (nome, descricao, preco, estoque, imagem_url, categoria)
join public.categoria c on c.nome = v.categoria
where not exists (
  select 1 from public.produto p where p.nome = v.nome
);

commit;
