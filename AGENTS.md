# Instruções para agentes — SITE DÁCORA LP

## Skills de design para avaliar — PENDENTE (incluído em 07/11/2026)

Ao abrir a sessão, se a tarefa mexer em página ou tela, avaliar se vale usar estas skills (instaladas para Claude e Codex na pasta comum de skills):

- `landing-page-design` — montar ou mexer em landing page pensando em conversão (estrutura, copy, tipografia, espaçamento).
- `redesign-existing-projects` — auditar uma página que já existe e corrigir o que está genérico ou mal-acabado.
- `web-design-engineer` — direção visual com referências (Apple, Linear, Aesop etc.) e crítica de design.
- `build-awwwards-quality-sites` — só quando o pedido for um site de alto impacto, com movimento e efeitos.
- `emil-design-eng` e `apple-design` (já instaladas) — acabamento: hover, clique, animação.

Regras do projeto e do cliente valem acima das skills. Depois do primeiro uso, trocar `PENDENTE` neste título por `JÁ REALIZADA em DD/MM/AAAA` e registrar em uma linha quais foram usadas e se ajudaram.


Este arquivo é a entrada única de Claude e Codex (o `CLAUDE.md` o importa). Leia-o antes de atuar no repositório. Para qualquer
trabalho no painel de relatórios, leia também `docs/PAINEL_PROGRESSO.md` e o
plano/handoff canônico indicado nele no repositório `OpenClaw-Dacora`.

**Trimestral, preparação local de 06/11/2026.** A [correção da recusa](docs/TESTE_RECUSA_MENSAL_TRIMESTRAL_2026-11-06.md) exige aplicar e conferir a restrição SQL da candidata da fábrica antes de publicar este portal. O GO local não autoriza banco remoto ou publicação.

**Para qualquer trabalho em `/data-hub`, BFF Data Hub, seletor/catálogo de campos ou documentação dessa frente, leia obrigatoriamente `docs/DATA_HUB_DIRETRIZ_QUERY_FIRST.md` e `docs/DATA_HUB_ESTADO_ATUAL.md`.** Desde 07/09/2026, o motor schema-first/wide é legado para expansão; não reintroduza cobertura por coluna/migration/view nem trate 51/4/621 como backlog de UI.

## Prioridade ativa — frente RA

> Foto do estado registrada aqui; a fonte que prevalece é o documento da frente citado abaixo. Confira lá antes de afirmar fase ou gate.

A frente **RA — Revisão Analítica Assistida dos Relatórios Mensais** é a
prioridade de desenvolvimento do painel. Sua fonte organizacional é
`OpenClaw-Dacora/docs/FRENTE_RA_REVISAO_ANALITICA_ASSISTIDA_2026-08-13.md`.
**RA1–RA5 estão publicadas; RA4 permanece parcial.** O acabamento do circuito
de recusa está em branch, ainda sem migration/publicação: fila e revisão passam
a explicar aguardando, processamento, falha e a nova versão que volta para
revisão humana, sem aprovação, fechamento ou envio automático. RA5 está em
`main/2a7dc4e`: página pública/PDF, aprovação e envio exigem o mesmo recibo AV4
exato. Vercel `success`; smoke autenticado desktop/celular passou sem mutação.
O primeiro fechamento humano real e o smoke positivo do link/PDF são o gate
operacional restante porque ainda não há relatório com recibo AV4 publicável;
depois de integrar fábrica, migration e portal vem RA6. Áudio continua
congelado até novo GO. A introdução segue como alvo principal; C1/C2/C3 são
insumo, não publicação independente. Cada fase RA deve acontecer em sessão
própria, na branch/worktree indicada pelo documento.

A RA não pertence a esta conversa nem a um modelo. Codex, Claude Code ou um
GPT customizado podem assumir uma fase compatível, mas Git, plano, estado e
handoff são a continuidade oficial. Executor sem acesso real ao checkout e aos
testes entrega proposta a revalidar. Antes de faltar contexto, pare a expansão
e registre branch, `HEAD`, diff, testes, efeitos externos e próximo gate.

Toda mudança de estado deve ser documentada na mesma sessão: implementação,
teste, commit, push, merge, publicação e validação em produção são eventos
distintos e não podem ser inferidos uns dos outros.

## Ajuste ativo — Instagram unificado dos mensais

Em 03/09/2026, a branch `codex/mensal-instagram-unificado-2026-09-03`
implementou o contrato em que o B1 **“O perfil do Instagram no mês”** pode
renderizar também o funil pago logo abaixo da faixa. A fonte da revisão
analítica recebe os dois recortes; `analise-instagram` deixa de ser uma seção
separada na montagem nova da fábrica. Smoke local não mutante passou em
1440×900 e 390×844, com uma seção e sem rolagem horizontal; `verifica:funil`,
`verifica:revisao`, lint e build completo também passaram. **Não está
publicado:** `main`, Vercel, Supabase, decisões editoriais e envios permanecem
intactos. Handoff canônico na fábrica:
`OpenClaw-Dacora/docs/HANDOFF_MENSAL_INSTAGRAM_E_DESTINOS_2026-09-03.md`.

## Escopo e segurança

**Reuniões:** contrato em `docs/REUNIOES.md`; correção da abertura e prova em `docs/HANDOFF_REUNIOES_ABERTURA_2026-10-29.md`. A visão inicial acompanha a identidade, sem compartilhar roteiro interno com convidados. Reunião restrita a e-mails escolhidos (16/12/2026): definida só por SQL, e as rotinas da Dácora ainda não a respeitam; ver a seção própria em `docs/REUNIOES.md`.

**Contexto do segundo cérebro (GO de 19/10/2026):** cartão interno na revisão
mensal, fora do snapshot/página pública/PDF. Sugestão por cliente, competência,
checksum e janela factual; acrescentar não sobrescreve contexto e não salva.
IA opcional organiza IDs, sem criar texto factual. Fonte canônica:
`OpenClaw-Dacora/docs/HANDOFF_CONTEXTO_MENSAL_CEREBRO_2026-10-19.md`.

- Preserve alterações de outras frentes e trabalhe em branch própria; não faça
  commit direto em `main`, push, publicação, alteração no Supabase ou envio de
  mensagem sem autorização explícita do PO.
- Decisão, recusa, criação de intenção de envio, worker e migrações do painel
  são fluxos governados. Não os acione, altere ou simule contra produção fora
  de uma autorização específica.
- Não deduza estado de relatório, destinatário, entrega ou dado ausente. Use as
  fontes e read-backs documentados no handoff vigente.

## Ferramentas de agentes

Lista, limites e o que cada uma pode fazer: [`docs/FERRAMENTAS_DE_AGENTES.md`](docs/FERRAMENTAS_DE_AGENTES.md) — leia antes de usar qualquer uma. Valem sempre: **Serena só para ler** (nada de editar, renomear ou refatorar por ela); **Playwright sem mutação** (não aprovar/recusar relatório, não criar intenção de envio, não acionar worker, não usar destinatário real); **TencentDB-Agent-Memory proibido** fora do sandbox separado. Nenhuma ferramenta autoriza instalação, configuração ou operação por si só.

## Verificação

Rode apenas os scripts pertinentes da raiz (`npm run verifica:*`, `npm run
build` ou `npm run lint`) e relate comandos, resultado e limitações. Não
declare validação visual, autenticada ou em produção sem evidência obtida na
rodada atual.

⚠️ **`npm run verifica:ra4` falha hoje, e a falha é PRÉ-EXISTENTE** (`recusa não
depende de análises prontas`: 502 onde espera 200). Ela vem do caminho da
recusa e pertence às branches `feat/recusa-causas-fabrica` /
`feat/recusa-causas-portal`. Conferido em 01/09/2026 contra a `main` anterior à
sessão: falha idêntico. **Não atribua essa falha à sua rodada nem tente
"consertá-la" de passagem.**

**`npm run verifica:cliente-enxuto`** (no `prebuild` desde 01/09/2026) fixa o
contrato do documento do cliente: as duas seções suspensas, a presença do dado
no snapshot, a numeração sem buraco e o botão de PDF — que existe só no link
do cliente e baixa o arquivo do servidor (ver "PDF do relatório mensal" abaixo).

## PDF do relatório mensal — UM gerador só (29/09/2026)

**O PDF nasce num lugar só: `api/_relatorio-pdf.ts`** (endereço `/api/relatorio-pdf`); o botão do link e a rotina do Drive da fábrica baixam o mesmo arquivo. ⚠️ Não gere PDF no navegador, não ofereça `window.print()` como PDF, não imprima a página com o Chrome. Marca sai da carteira (`src/reports/marcas.ts`), nunca do nome do cliente.

**Antes de mexer em PDF, em `api/`, no `vercel.json`, em `src/reports/pdf/` ou em `marcas.ts`, leia [`docs/GUIA_PDF_RELATORIO_MENSAL.md`](docs/GUIA_PDF_RELATORIO_MENSAL.md) inteiro.** Ele traz as armadilhas medidas que derrubam a publicação; as três que mais custaram: a Vercel Hobby já está no limite de **12 funções** (endpoint novo entra como `_arquivo` despachado por função existente); mexeu em `src/reports/pdf/` ou `marcas.ts`, **reempacote e versione** `api/_pdf-empacotado.js`; não tire o `includeFiles` do `vercel.json`.

⚠️ **Ao conferir algo publicado, olhe o artefato que o NAVEGADOR aplica.** As
rotas de relatório são montadas no cliente: `curl` na página devolve só a casca,
e nem o bundle `index-*.js` nem o `index-*.css` contêm o relatório — ele vive em
chunk separado. Três falsos negativos saíram disso em 01/09/2026.
