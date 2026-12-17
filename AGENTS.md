# Instruções para agentes — SITE DÁCORA LP

Leia este arquivo por inteiro antes de atuar no repositório. Para qualquer
trabalho no painel de relatórios, leia também `docs/PAINEL_PROGRESSO.md` e o
plano/handoff canônico indicado nele no repositório `OpenClaw-Dacora`.

**Trimestral, preparação local de 06/11/2026.** A [correção da recusa](docs/TESTE_RECUSA_MENSAL_TRIMESTRAL_2026-11-06.md) exige aplicar e conferir a restrição SQL da candidata da fábrica antes de publicar este portal. O GO local não autoriza banco remoto ou publicação.

**Para qualquer trabalho em `/data-hub`, BFF Data Hub, seletor/catálogo de campos ou documentação dessa frente, leia obrigatoriamente `docs/DATA_HUB_DIRETRIZ_QUERY_FIRST.md` e `docs/DATA_HUB_ESTADO_ATUAL.md`.** Desde 07/09/2026, o motor schema-first/wide é legado para expansão; não reintroduza cobertura por coluna/migration/view nem trate 51/4/621 como backlog de UI.

## Prioridade ativa — frente RA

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

## Ferramentas homologadas em piloto

Estas referências não autorizam instalação, configuração nem execução por si
só. Antes de usá-las, confirme que a integração está disponível no ambiente e
aplique a regra de autorização da tarefa.

### Context7 — documentação atual

Use para consultar documentação oficial e versionada de dependências, APIs e
frameworks antes de implementar ou revisar mudanças. Registre a versão efetiva
presente em `package.json`/lockfile quando ela for relevante; Context7 não
substitui os contratos e convenções já definidos neste repositório.

### Serena — navegação semântica, piloto somente leitura

Serena está autorizado globalmente apenas para localizar símbolos, dependências
e referências. Não use capacidades de edição, renomeação, refactor ou escrita
automática até uma autorização posterior do PO. Confirme o escopo de acesso
antes de abrir arquivos sensíveis.

### Playwright MCP — smoke e regressão visual

Quando uma tarefa exigir prova reproduzível, use Playwright MCP para smoke
autenticado e regressão visual do painel e das rotas de relatório. Testes devem
ser não mutantes: não aprovar/recusar relatórios, não criar intenção de envio,
não acionar workers e não usar destinatários reais. Qualquer fluxo autenticado
ou acesso a produção continua sujeito ao gate específico do handoff.

### Revisão, continuidade e segurança

- **Plugin Codex no Claude Code:** segunda opinião e revisão adversarial quando
  solicitado pela fase; não substitui teste nem autorização.
- **DX:** usar os atalhos de handoff, investigação de CI, revisão de
  `CLAUDE.md` e redução de contexto quando disponíveis, preservando as fontes
  canônicas do projeto.
- **Security Guidance:** revisar o diff quando a fase tocar autenticação,
  autorização, conteúdo gerado ou rotas; registrar que o código pode ser
  enviado ao provedor configurado antes de usar a revisão por IA.
- **TencentDB-Agent-Memory:** somente avaliação no sandbox separado. É proibido
  configurar, iniciar ou integrar ao painel, OpenClaw ou produção sem novo GO.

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

**O PDF nasce num lugar só: `api/_relatorio-pdf.ts` (endereço `/api/relatorio-pdf`)**, que monta
`src/reports/pdf/RelatorioPdf.tsx` no servidor (fontes e logos embutidos em
`recursos-embutidos.ts`, miniaturas baixadas antes, duas passadas para o
sumário da capa). O botão "Exportar PDF" do link **baixa** esse arquivo, e a
rotina do Drive da fábrica (`OpenClaw-Dacora/src/lib/relatorio-pdf.js`)
**baixa o mesmo**. Decisão do PO: *"não era pra ter dois geradores de PDF"*.

- ⚠️ **Não volte a gerar PDF no navegador, nem a oferecer `window.print()`
  como PDF, nem a imprimir a página com o Chrome.** Os dois caminhos antigos
  (react-pdf no navegador desde 08/09 e impressão do Chrome no Drive desde
  21/09) foram removidos por produzirem dois documentos diferentes do mesmo
  relatório. Melhoria de layout do PDF mexe em `RelatorioPdf.tsx` e vale para
  o botão e para o Drive ao mesmo tempo. O `@media print` de `report.css`
  continua existindo só para quem apertar Ctrl+P na tela — não é produto.
- **Marca pela carteira** (`src/reports/marcas.ts`): `identidade.carteira ===
  'ALLGROTECH'` sai com logo e cores da Allgrotech, na página e no PDF;
  o resto é Dácora. Decisão do PO de 29/09/2026, que substituiu o "só Dácora"
  de 04/08. Nunca decida marca pelo nome do cliente.
- **Três armadilhas do motor `@react-pdf` medidas em 29/09**, travadas por
  `verifica:pdf-dedicado`: (1) `minHeight` em peça que o motor move de folha
  explode para milhões de pontos; (2) `lineHeight` na folha ou em peça `fixed`
  é remultiplicada a cada folha; (3) texto dentro de `<Svg>` corrompe a
  medição do que vem depois, e cabeçalho de tabela `fixed` falha — tabela
  longa é cortada em blocos com o próprio cabeçalho. Seção = título grampeado
  ao primeiro pedaço do conteúdo (`wrap={false}`), nunca `minPresenceAhead`.
- ⚠️ **O plano Hobby da Vercel aceita no máximo 12 funções** (arquivos de
  `api/` sem `_` no início) e já são 12. A prévia desta entrega falhou com
  `exceeded_serverless_functions_per_deployment` quando o PDF virou a 13ª; por
  isso ele mora em `api/_relatorio-pdf.ts` e é servido pela função
  `relatorio-publico` (encaminhamento no `vercel.json`, carregado sob
  demanda). **Endpoint novo entra como `_arquivo` despachado por uma função
  existente**, nunca como arquivo novo em `api/`.
- ⚠️ **A Vercel não compila `.tsx` dentro de função.** A segunda prévia caiu
  com `ERR_MODULE_NOT_FOUND: .../RelatorioPdf.js`. Por isso a função usa
  `api/_pdf-empacotado.js`, gerado por `node scripts/empacotar-pdf.mjs` e
  VERSIONADO. **Mexeu em `src/reports/pdf/` ou em `marcas.ts`? Reempacote e
  versione** — `verifica:pdf-dedicado` reempacota e compara, e derruba o build
  se o pacote estiver velho.
- ⚠️ **O pdfkit carrega as fontes-padrão por caminho dinâmico** e a Vercel
  não as leva sozinha (terceira prévia: `Cannot find module
  .../pdfkit/js/standard-fonts/Helvetica.cjs`, com a função inteira caindo).
  O `vercel.json` declara `includeFiles` para `api/relatorio-publico.ts`; não
  tire, e se o PDF mudar de função, leve a declaração junto.
- **Imports relativos com `.js`** em toda a cadeia de `api/_relatorio-pdf.ts` (endereço `/api/relatorio-pdf`)
  (a Vercel compila arquivo por arquivo).
- Conferência visual: `npm run pdf:prototipos` gera os PDFs das fixtures em
  `output/pdf/` pelo mesmo caminho do servidor.
- **O mesmo gerador desenha o relatório ANUAL (04/11/2026, pedido do PO).**
  Snapshot com `identidade.produto === 'anual_externo_cliente'` troca só os
  rótulos ("Relatório anual", "O ano em números", "Resumo do ano", período
  por extenso em `identidade.rotuloPeriodo`); o mensal não muda (seção 8 de
  `verifica:pdf-dedicado`). O anual não passa pelo banco nem pelo link:
  `scripts/gerar-pdf-anual.mts` desenha a partir do pacote da fábrica. Roteiro:
  `OpenClaw-Dacora/.claude/skills/relatorio-anual/SKILL.md`.
- **A capa soma as plataformas (07/10/2026, pedido do PO).** "O mês em
  números" era a primeira faixa da montagem — no relatório de leads, só o Meta
  (Karyne, setembro: R$ 886,23 e 24 leads, com o Google fora). Hoje
  `src/reports/pdf/capa.ts` decide: investimento soma sempre; resultado soma só
  em `servicos_leads`/`small_cap` e quando as plataformas usam o mesmo nome
  (Leads + Leads); venda nunca soma; plataforma "não se aplica" não conta; uma
  plataforma só mantém a capa antiga. É a única conta feita no PDF — exceção
  declarada à regra "matemática vem pronta do snapshot", porque o PO pediu sem
  regerar relatório. Regressão e mutações em `verifica:pdf-dedicado`, seção 7.

⚠️ **Ao conferir algo publicado, olhe o artefato que o NAVEGADOR aplica.** As
rotas de relatório são montadas no cliente: `curl` na página devolve só a casca,
e nem o bundle `index-*.js` nem o `index-*.css` contêm o relatório — ele vive em
chunk separado. Três falsos negativos saíram disso em 01/09/2026.
