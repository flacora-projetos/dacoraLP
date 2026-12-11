-- Painel semanal de criativos (contrato v1, 10/12/2026).
-- Fonte: OpenClaw-Dacora/docs/FRENTE_PAINEL_CRIATIVOS_2026-12-10.md.
--
-- Um painel por cliente, com dois tokens longos: o interno abre a versão com
-- sugestões de pausa; o do cliente abre a versão sem nada interno (a rota do
-- portal remove os campos internos no servidor). Cada semana guarda os dados
-- coletados pelo OpenClaw e a análise (null quando ela não saiu).
--
-- Sem políticas de RLS: só a chave de serviço (VPS e rota do portal) lê e
-- grava. Miniaturas no bucket PRIVADO `criativos-miniaturas`, caminho
-- `<cliente_slug>/<semana_inicio>/<anuncio_id>.<ext>`; o JSON guarda
-- `storage://criativos-miniaturas/<caminho>` e o portal assina na leitura.
--
-- NÃO APLICADA. Aplicar só com GO do PO.

begin;

create table public.criativos_paineis (
  id uuid primary key default gen_random_uuid(),
  cliente_slug text not null unique,
  cliente_nome text not null,
  token_interno text not null unique check (token_interno ~ '^[A-Za-z0-9_-]{32,128}$'),
  token_cliente text not null unique check (token_cliente ~ '^[A-Za-z0-9_-]{32,128}$'),
  criado_em timestamptz not null default now()
);

create table public.criativos_semanas (
  id uuid primary key default gen_random_uuid(),
  painel_id uuid not null references public.criativos_paineis(id) on delete cascade,
  semana_inicio date not null,
  semana_fim date not null,
  gerado_em timestamptz not null default now(),
  dados jsonb not null,
  analise jsonb,
  unique (painel_id, semana_inicio)
);

alter table public.criativos_paineis enable row level security;
alter table public.criativos_semanas enable row level security;
-- sem políticas: só a chave de serviço (VPS e rota do portal) lê e grava.

-- Bucket privado das miniaturas. Nenhuma migração deste repositório criava
-- bucket até aqui (o `relatorios-miniaturas` nasceu fora delas); esta é a
-- forma padrão do Supabase, idempotente, sem política pública.
insert into storage.buckets (id, name, public)
values ('criativos-miniaturas', 'criativos-miniaturas', false)
on conflict (id) do nothing;

commit;
