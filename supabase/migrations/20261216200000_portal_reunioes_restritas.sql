begin;

-- Reunião só para pessoas escolhidas (pedido do PO, 16/12/2026): quando preenchida,
-- só estes e-mails veem a reunião, na lista e pelo endereço, mesmo sendo da equipe
-- ou tendo convite. Vazia (null) mantém a regra de sempre.
alter table public.portal_reunioes
  add column restrita_a text[]
  check (
    restrita_a is null
    or (
      cardinality(restrita_a) between 1 and 20
      and array_position(restrita_a, null) is null
    )
  );

comment on column public.portal_reunioes.restrita_a is
  'E-mails em minúsculas que podem ver a reunião; null = equipe e convidados, como antes.';

commit;
