-- Painel de criativos: mês fechado ao lado das semanas (Avlon, 15/12/2026: "ter o filtro
-- do mês também"; PO: "Sim, faça o mês"). O mês mora na mesma tabela, marcado por `tipo`.
-- Mês e semana podem começar no mesmo dia (dia 1 numa segunda), por isso a chave única
-- passa a incluir o tipo. Linhas existentes viram 'semana' pelo padrão.
-- Contrato: OpenClaw-Dacora/docs/FRENTE_PAINEL_CRIATIVOS_2026-12-10.md.
alter table public.criativos_semanas
  add column if not exists tipo text not null default 'semana'
  constraint criativos_semanas_tipo_check check (tipo in ('semana', 'mes'));

alter table public.criativos_semanas
  drop constraint if exists criativos_semanas_painel_id_semana_inicio_key;

alter table public.criativos_semanas
  add constraint criativos_semanas_painel_id_tipo_semana_inicio_key unique (painel_id, tipo, semana_inicio);
