/**
 * Painel semanal de criativos: a rota de leitura por chave e a separação das
 * versões. A prova que importa é a última: a versão do cliente não carrega
 * NENHUM campo interno, em nenhum nível do JSON.
 */
import assert from 'node:assert/strict';
import handler from '../api/relatorio-publico.ts';
import { separarChave, lerPainelCriativos } from '../api/_criativos-painel.ts';
import { respostaDemo } from '../src/criativos/demo.ts';
import { CAMPOS_INTERNOS, dadosDoCliente } from '../src/criativos/versao-cliente.ts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SLUG = 'loja_exemplo';
/* Contrato revisto em 10/12: token de 64 hexadecimais, slug com "_" e sem "-". */
const TOKEN_INTERNO = '0123456789abcdef'.repeat(4);
const TOKEN_CLIENTE = 'fedcba9876543210'.repeat(4);
const PAINEL = { id: '22222222-2222-4222-8222-222222222222', cliente_slug: SLUG, cliente_nome: 'Loja Exemplo', token_interno: TOKEN_INTERNO, token_cliente: TOKEN_CLIENTE };

/* As semanas do banco nascem da demo INTERNA (com tudo o que é interno). */
const demo = respostaDemo('interna', null);
const dadosRecente = structuredClone(demo.semana.dados);
dadosRecente.pecas[0].miniatura = { src: `storage://criativos-miniaturas/${SLUG}/2026-12-03/demo-v01.jpg`, alt: 'a' };
dadosRecente.pecas[1].miniatura = { src: `storage://criativos-miniaturas/outro_cliente/2026-12-03/demo-v02.jpg`, alt: 'b' };
dadosRecente.pecas[2].miniatura = { src: 'https://cdn.exemplo.com/x.jpg', alt: 'c' };
/* Posts orgânicos (Avlon, 11/12/2026): mesma assinatura e mesma conferência de caminho. */
dadosRecente.organico!.posts[0].miniatura = { src: `storage://criativos-miniaturas/${SLUG}/2026-12-03/ig_demo1.jpg`, alt: 'p' };
dadosRecente.organico!.posts[1].miniatura = { src: `storage://criativos-miniaturas/outro_cliente/2026-12-03/ig_demo2.jpg`, alt: 'q' };
const analiseRecente = structuredClone(demo.semana.analise);
const SEMANAS = [
  { tipo: 'semana', semana_inicio: '2026-12-03', semana_fim: '2026-12-09', dados: dadosRecente, analise: analiseRecente },
  { tipo: 'semana', semana_inicio: '2026-11-26', semana_fim: '2026-12-02', dados: structuredClone(respostaDemo('interna', '2026-11-26').semana.dados), analise: null },
];
/* Mês fechado (15/12/2026): mesma tabela, `tipo = 'mes'`. Começa no mesmo dia de uma semana
   gravada de propósito (dia 1 numa segunda acontece): só o tipo separa os dois. */
const dadosMes = structuredClone(respostaDemo('interna', 'mes:2026-11').semana.dados);
const MESES = [
  { tipo: 'mes', semana_inicio: '2026-11-26', semana_fim: '2026-12-25', dados: dadosMes, analise: null },
];
const LINHAS = [...SEMANAS, ...MESES];

process.env.SUPABASE_URL = 'https://projeto.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-de-teste';
const fetchOriginal = globalThis.fetch;
let consultas: string[] = [];

globalThis.fetch = (async (entrada: any, init?: RequestInit) => {
  const url = decodeURIComponent(String(entrada));
  consultas.push(url);
  let corpo: unknown = [];
  if (url.endsWith('/storage/v1/object/sign/criativos-miniaturas')) {
    corpo = JSON.parse(String(init?.body)).paths.map((path: string) => ({ path, error: null, signedURL: `/object/sign/criativos-miniaturas/${path}?token=t` }));
  } else if (url.includes('/rest/v1/criativos_paineis?')) {
    corpo = (url.includes(TOKEN_INTERNO) || url.includes(TOKEN_CLIENTE)) ? [PAINEL] : [];
  } else if (url.includes('/rest/v1/criativos_semanas?')) {
    /* Sem filtro de tipo o banco devolve os dois: é o que prova que a rota filtra. */
    const tipo = /[?&]tipo=eq\.(\w+)/.exec(url)?.[1];
    const doTipo = LINHAS.filter(l => !tipo || l.tipo === tipo).sort((a, b) => b.semana_inicio.localeCompare(a.semana_inicio));
    if (url.includes('select=semana_inicio,semana_fim&')) {
      corpo = doTipo.map(({ semana_inicio, semana_fim }) => ({ semana_inicio, semana_fim }));
    } else {
      const m = /semana_inicio=eq\.([\d-]+)/.exec(url);
      corpo = doTipo.filter(s => s.semana_inicio === m?.[1]);
    }
  }
  return new Response(JSON.stringify(corpo), { status: 200, headers: { 'content-type': 'application/json' } });
}) as typeof fetch;

const assinar = async (caminhos: string[]) => caminhos.map(path => ({ path, error: null, signedUrl: `https://projeto.supabase.co/storage/v1/object/sign/criativos-miniaturas/${path}?token=t` }));

function chavesDe(valor: unknown, achadas = new Set<string>()): Set<string> {
  if (Array.isArray(valor)) valor.forEach(v => chavesDe(v, achadas));
  else if (valor && typeof valor === 'object') {
    for (const [k, v] of Object.entries(valor)) { achadas.add(k); chavesDe(v, achadas); }
  }
  return achadas;
}

function resposta() {
  let status = 200; const headers = new Map<string, string>(); let body: any;
  return {
    setHeader(n: string, v: string) { headers.set(n.toLowerCase(), v); },
    status(v: number) { status = v; return this; },
    json(v: any) { body = v; return this; },
    ler() { return { status, headers, body }; },
  } as any;
}

try {
  /* 1. Separar slug e token pelo ÚLTIMO "-". */
  assert.deepEqual(separarChave(`${SLUG}-${TOKEN_CLIENTE}`), { slug: SLUG, token: TOKEN_CLIENTE });
  assert.deepEqual(separarChave(`sant_alberti-${TOKEN_CLIENTE}`), { slug: 'sant_alberti', token: TOKEN_CLIENTE });
  assert.equal(separarChave(`sant-alberti-${TOKEN_CLIENTE}`), null, 'slug com "-" não existe no contrato');
  assert.equal(separarChave('loja_exemplo-curto'), null);
  assert.equal(separarChave(`LOJA-${TOKEN_CLIENTE}`), null, 'slug com maiúscula não é slug');
  assert.equal(separarChave(`${SLUG}-${TOKEN_CLIENTE}'or'1`), null);
  assert.equal(separarChave(TOKEN_CLIENTE), null, 'sem slug não abre');

  /* 2. Interna: tudo o que é interno chega. */
  const interna = await lerPainelCriativos(`${SLUG}-${TOKEN_INTERNO}`, null, { assinar });
  assert.equal(interna.status, 200);
  const ci: any = interna.corpo;
  assert.equal(ci.versao, 'interna');
  assert.equal(ci.semana.semana_inicio, '2026-12-03', 'sem ?semana abre a mais recente');
  assert.deepEqual(ci.semanas.map((s: any) => s.semana_inicio), ['2026-12-03', '2026-11-26']);
  assert.ok(ci.semana.dados.pecas.some((p: any) => p.sugestao?.acao === 'pausar'), 'a fixture tem sugestão (senão o teste do cliente não prova nada)');
  assert.ok(Array.isArray(ci.semana.analise.pausar_substituir) && ci.semana.analise.pausar_substituir.length === 2);
  assert.ok(ci.semana.analise.notas_internas);
  assert.ok(ci.semana.dados.criterios.pausa);
  assert.ok(ci.semana.analise.uso, 'o uso (custo e tokens) chega à interna');

  /* 3. Miniaturas: assina só o caminho deste cliente e desta semana. */
  assert.match(ci.semana.dados.pecas[0].miniatura.src, /^https:\/\/projeto\.supabase\.co\/storage\/v1\/object\/sign\/criativos-miniaturas\/loja_exemplo\/2026-12-03\/demo-v01\.jpg/);
  assert.equal(ci.semana.dados.pecas[1].miniatura, null, 'caminho de outro cliente não é assinado');
  assert.ok(ci.semana.dados.pecas[1].motivo_sem_miniatura);
  assert.equal(ci.semana.dados.pecas[2].miniatura, null, 'endereço fora do bucket privado não é servido');
  assert.match(ci.semana.dados.organico.posts[0].miniatura.src, /sign\/criativos-miniaturas\/loja_exemplo\/2026-12-03\/ig_demo1\.jpg/, 'post orgânico é assinado');
  assert.equal(ci.semana.dados.organico.posts[1].miniatura, null, 'post de outro cliente não é assinado');

  /* 4. Cliente: NENHUM campo interno, em nenhum nível. */
  const cliente = await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, null, { assinar });
  assert.equal(cliente.status, 200);
  const cc: any = cliente.corpo;
  assert.equal(cc.versao, 'cliente');
  const chaves = chavesDe(cc);
  for (const campo of CAMPOS_INTERNOS) assert.ok(!chaves.has(campo), `versão do cliente vazou "${campo}"`);
  const texto = JSON.stringify(cc);
  for (const pedaco of [
    analiseRecente.notas_internas!,
    analiseRecente.pausar_substituir![0].substituir_por,
    dadosRecente.criterios.pausa!,
    dadosRecente.pecas.find((p: any) => p.sugestao)!.sugestao!.motivo,
    analiseRecente.resumo_whatsapp!,
    'tokens_entrada',
    /* Fernanda, via Flávio (11/12/2026): a análise escrita é só da equipe. */
    analiseRecente.resumo_semana!,
    analiseRecente.o_que_produzir![0],
    analiseRecente.destaques![0].por_que,
  ]) assert.ok(!texto.includes(pedaco), `texto interno apareceu na versão do cliente: ${pedaco.slice(0, 40)}`);
  assert.equal(cc.semana.analise, null, 'a versão do cliente não leva texto da análise escrita');
  assert.ok(cc.semana.dados.pecas.every((p: any) => !p.motivo_sem_miniatura), 'motivo técnico da miniatura vazou para o cliente');
  /* Marcações internas nos nomes ("[03/12] ❌") não chegam ao cliente; a equipe continua vendo. */
  {
    const marcada: any = structuredClone(dadosRecente);
    marcada.pecas[0].nome = '[03/12] ❌';
    marcada.pecas[0].miniatura = { src: 'x', alt: 'Criativo [03/12] ❌' };
    marcada.pecas[1].nome = 'POST 02/12 ✅ teste';
    marcada.pecas[1].conjunto = 'IG 30D ⚠️ | FEED';
    const limpa = dadosDoCliente(marcada);
    assert.equal(limpa.pecas[0].nome, '[03/12]');
    assert.equal(limpa.pecas[0].miniatura.alt, 'Criativo [03/12]');
    assert.equal(limpa.pecas[1].nome, 'POST 02/12 teste');
    assert.equal(limpa.pecas[1].conjunto, 'IG 30D | FEED');
    assert.equal(marcada.pecas[0].nome, '[03/12] ❌', 'a versão interna não muda');
  }
  /* Avlon (PO, 11/12/2026: "o cliente também precisa"): loja, linhas e orgânico chegam ao cliente; o post sugerido pela IA não (análise escrita é só da equipe). */
  assert.ok(cc.semana.dados.loja && cc.semana.dados.linhas?.length && cc.semana.dados.organico?.posts?.length);
  assert.ok(cc.semana.dados.pecas.some((p: any) => p.estreante) && cc.semana.dados.pecas.some((p: any) => p.publicos?.length > 1));
  /* Sinais (11/12/2026): "verba concentrada" é só da equipe; "cansaço" o cliente vê. */
  const sinaisCliente = cc.semana.dados.pecas.flatMap((p: any) => (p.sinais ?? []).map((s: any) => s.tipo));
  assert.ok(!sinaisCliente.includes('verba_concentrada'), 'sinal interno vazou para o cliente');
  assert.ok(sinaisCliente.includes('cansaco'), 'o cliente continua vendo o sinal de cansaço');
  assert.ok(!cc.semana.dados.criterios.verba_concentrada && cc.semana.dados.criterios.cansaco);
  const sinaisInternos = (interna.corpo as any).semana.dados.pecas.flatMap((p: any) => (p.sinais ?? []).map((s: any) => s.tipo));
  assert.ok(sinaisInternos.includes('verba_concentrada'), 'a equipe vê a verba concentrada');
  assert.equal(cc.semana.dados.pecas.length, dadosRecente.pecas.length, 'nenhuma peça some, só os campos internos');
  assert.ok(!texto.includes(TOKEN_CLIENTE) && !texto.includes(TOKEN_INTERNO), 'token nunca volta no JSON');
  assert.ok(!JSON.stringify(interna.corpo).includes(TOKEN_INTERNO), 'token nunca volta no JSON (interna)');
  /* O banco continua intacto: a remoção é só na resposta. */
  assert.ok(SEMANAS[0].dados.pecas.some((p: any) => p.sugestao));

  /* 5. Semana anterior, semana inexistente, semana malformada. */
  const anterior = await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, '2026-11-26', { assinar });
  assert.equal(anterior.status, 200);
  assert.equal((anterior.corpo as any).semana.semana_inicio, '2026-11-26');
  assert.equal((anterior.corpo as any).semana.analise, null, 'semana sem análise segue sem análise');
  assert.equal((await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, '2025-01-02', { assinar })).status, 404);
  assert.equal((await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, '2026-12-3', { assinar })).status, 404);

  /* 5b. Mês fechado (15/12/2026): nunca entra na lista das semanas nem vira a mais recente; abre
     por ?mes=AAAA-MM; a semana que começa no mesmo dia continua sendo a semana. */
  const listas: any = (await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, null, { assinar })).corpo;
  assert.deepEqual(listas.semanas.map((s: any) => s.semana_inicio), ['2026-12-03', '2026-11-26'], 'o mês não entra na lista das semanas');
  assert.deepEqual(listas.meses.map((m: any) => m.semana_inicio), ['2026-11-26']);
  assert.equal(listas.semana.tipo, 'semana');
  assert.equal((anterior.corpo as any).semana.tipo, 'semana', 'semana com o mesmo início de um mês abre a semana');
  assert.equal((anterior.corpo as any).semana.dados.periodo.tipo, undefined);
  /* O mês da fixture começa em 26/11 só para colidir; o pedido é sempre o dia 1. */
  MESES[0].semana_inicio = '2026-11-01';
  const doMes: any = (await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, null, { assinar, mes: '2026-11' })).corpo;
  assert.equal(doMes.semana.tipo, 'mes');
  assert.equal(doMes.semana.semana_inicio, '2026-11-01');
  assert.equal(doMes.semana.dados.periodo.tipo, 'mes');
  for (const campo of CAMPOS_INTERNOS) assert.ok(!chavesDe(doMes).has(campo), `mês do cliente vazou "${campo}"`);
  for (const errado of ['2026-13', '2026-1', '2026-11-01', '2026-12']) {
    assert.equal((await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, null, { assinar, mes: errado })).status, 404, `mês ${errado}`);
  }
  assert.equal((await lerPainelCriativos(`${SLUG}-${TOKEN_CLIENTE}`, '2026-12-03', { assinar, mes: '2026-11' })).status, 404, 'semana e mês juntos não abrem');
  const mesPelaRota = resposta();
  await handler({ method: 'GET', url: `/api/relatorio-publico?formato=criativos&chave=${SLUG}-${TOKEN_CLIENTE}&mes=2026-11` } as any, mesPelaRota);
  assert.equal(mesPelaRota.ler().body.semana.tipo, 'mes', 'o mês chega pela função publicada');
  const ambos = resposta();
  await handler({ method: 'GET', url: `/api/relatorio-publico?formato=criativos&chave=${SLUG}-${TOKEN_CLIENTE}&mes=2026-11&semana=2026-12-03` } as any, ambos);
  assert.equal(ambos.ler().status, 404);

  /* 6. 404 genérico: slug errado, token inexistente, formato inválido. */
  const slugErrado = await lerPainelCriativos(`outro_cliente-${TOKEN_INTERNO}`, null, { assinar });
  const inexistente = await lerPainelCriativos(`${SLUG}-${'a'.repeat(64)}`, null, { assinar });
  consultas = [];
  const malformado = await lerPainelCriativos(`${SLUG}-abc`, null, { assinar });
  assert.equal(consultas.length, 0, 'chave malformada nem consulta o banco');
  for (const r of [slugErrado, inexistente, malformado]) {
    assert.equal(r.status, 404);
    assert.deepEqual(r.corpo, slugErrado.corpo, 'o 404 é o mesmo, sem dizer por quê');
  }

  /* 7. Pela função publicada (encaminhamento ?formato=criativos): cabeçalhos e método. */
  const res = resposta();
  await handler({ method: 'GET', url: `/api/relatorio-publico?formato=criativos&chave=${SLUG}-${TOKEN_CLIENTE}` } as any, res);
  const lido = res.ler();
  assert.equal(lido.status, 200);
  assert.equal(lido.body.versao, 'cliente');
  assert.match(lido.body.semana.dados.pecas[0].miniatura.src, /\/storage\/v1\/object\/sign\/criativos-miniaturas\/loja_exemplo\/2026-12-03\/demo-v01\.jpg\?token=t$/, 'assinatura pelo caminho real do Storage');
  assert.match(lido.headers.get('cache-control'), /no-store/);
  assert.match(lido.headers.get('x-robots-tag'), /noindex/);
  assert.equal(lido.headers.get('referrer-policy'), 'no-referrer');
  const post = resposta();
  await handler({ method: 'POST', url: `/api/relatorio-publico?formato=criativos&chave=${SLUG}-${TOKEN_CLIENTE}` } as any, post);
  assert.equal(post.ler().status, 405);
  const duas = resposta();
  await handler({ method: 'GET', url: `/api/relatorio-publico?formato=criativos&chave=a&chave=${SLUG}-${TOKEN_CLIENTE}` } as any, duas);
  assert.equal(duas.ler().status, 404, 'duas chaves na URL não abrem nada');

  /* 8. A demo do cliente passa pela mesma remoção. */
  const chavesDemo = chavesDe(respostaDemo('cliente', null));
  for (const campo of CAMPOS_INTERNOS) assert.ok(!chavesDemo.has(campo), `demo do cliente vazou "${campo}"`);

  /* 8b. Grupos opacos: a demo tem id composto e checkout, e a página não tem lista fixa de grupos. */
  const gruposDemo = respostaDemo('interna', null).semana.dados.grupos.map(g => g.id);
  assert.ok(gruposDemo.includes('checkout') && gruposDemo.includes('trafego_site__link_click'));
  const pagina = readFileSync(new URL('../src/criativos/PainelCriativos.tsx', import.meta.url), 'utf8');
  for (const id of ['trafego_perfil', 'trafego_site', 'checkout', 'engajamento', 'mensagens', "'leads'"]) {
    assert.ok(!pagina.includes(id), `a página não pode ter lista fixa de grupos (achou ${id})`);
  }

  /* 9. Rotas e cabeçalhos no vercel.json; nenhuma função nova (limite de 12). */
  const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const rotas: any[] = vercel.routes;
  assert.ok(rotas.some(r => r.src === '/api/criativos-painel' && r.dest === '/api/relatorio-publico?formato=criativos'));
  const cab = rotas.find(r => r.src === '/criativos/(.*)' && r.headers);
  assert.ok(cab, 'cabeçalhos de /criativos/');
  assert.match(cab.headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.match(cab.headers['X-Robots-Tag'], /noindex/);
  assert.match(cab.headers['Cache-Control'], /no-store/);
  assert.ok(rotas.some(r => r.src === '/criativos/(.*)' && r.dest === '/app.html'));

  /* 9. Fase 2 (11/12/2026): o número da sugestão de pausa é o GRAVADO pelo OpenClaw, não a
     posição calculada pela página — é ele que a Fernanda responde no grupo. Os números da
     fixture vêm invertidos em relação ao investimento para a prova não passar por acaso. */
  const comNumero = respostaDemo('interna', null) as any;
  const sugeridas = comNumero.semana.dados.pecas.filter((p: any) => p.sugestao);
  assert.equal(sugeridas.length, 2, 'a demo tem duas sugestões');
  const [maior, menor] = [...sugeridas].sort((a: any, b: any) => b.metricas.investimento - a.metricas.investimento);
  maior.sugestao.numero = 7;
  menor.sugestao.numero = 3;
  // O CSS da página não carrega fora do navegador: a página é empacotada com o CSS vazio
  // (esbuild) e importada do pacote — não depende de gancho de carregamento do Node,
  // que muda de versão para versão (o da Vercel devolvia o módulo vazio).
  const pacote = await build({
    entryPoints: [fileURLToPath(new URL('../src/criativos/PainelCriativos.tsx', import.meta.url))],
    bundle: true, write: false, format: 'esm', platform: 'node', packages: 'external',
    jsx: 'automatic', loader: { '.css': 'empty' }, logLevel: 'silent',
  });
  // Em node_modules (descartável, fora do Git), para o pacote achar o react do projeto;
  // nome fixo, sobrescrito a cada execução.
  const pastaPacote = fileURLToPath(new URL('../node_modules/.cache/verifica-criativos/', import.meta.url));
  mkdirSync(pastaPacote, { recursive: true });
  const arquivoPacote = join(pastaPacote, 'painel.mjs');
  writeFileSync(arquivoPacote, pacote.outputFiles[0].text);
  const { default: PainelCriativos } = await import(pathToFileURL(arquivoPacote).href);
  assert.equal(typeof PainelCriativos, 'function', 'a página carregou fora do navegador');
  const html = renderToStaticMarkup(createElement(PainelCriativos as any, { resposta: comNumero }));
  const aPartirDasPausas = html.slice(html.indexOf('cp-t-pausas'));
  assert.ok(aPartirDasPausas.includes('aria-label="Sugestão 3"') && aPartirDasPausas.includes('aria-label="Sugestão 7"'), 'a página mostra o número gravado');
  assert.ok(!aPartirDasPausas.includes('aria-label="Sugestão 1"'), 'a página não recalcula a numeração');
  assert.ok(aPartirDasPausas.indexOf(menor.nome) < aPartirDasPausas.indexOf(maior.nome), 'a lista segue o número gravado');
  /* Semana gravada antes da fase 2 (sem número): vale a ordem antiga, maior investimento primeiro. */
  const semNumero = respostaDemo('interna', null) as any;
  const htmlAntigo = renderToStaticMarkup(createElement(PainelCriativos as any, { resposta: semNumero }));
  assert.ok(htmlAntigo.slice(htmlAntigo.indexOf('cp-t-pausas')).includes('aria-label="Sugestão 1"'));

  /* 10. Mês na página: título do mês, seletor com semanas e meses, e o mês não lista pausa. */
  const htmlMes = renderToStaticMarkup(createElement(PainelCriativos as any, { resposta: respostaDemo('interna', 'mes:2026-11') }));
  assert.ok(htmlMes.includes('Mês de <strong>novembro de 2026</strong>'));
  assert.ok(htmlMes.includes('label="Meses fechados"') && htmlMes.includes('label="Semanas"'));
  assert.ok(htmlMes.includes('não sugere pausa'));
  assert.ok(!htmlMes.includes('aria-label="Sugestão 1"'));
  assert.ok(!htmlMes.includes('nesta semana'), 'o mês não fala "nesta semana"');

  /* 11. Verba concentrada na versão do cliente só quando o cliente decidiu vê-la (Osiris, 22/12/2026). */
  {
    const base: any = structuredClone(dadosRecente);
    base.pecas[0].sinais = [{ tipo: 'verba_concentrada', texto: 'Levou 46% da verba.' }, { tipo: 'cansaco', texto: 'Cansou.' }];
    base.pecas[0].metricas.fatia_da_verba = 0.46;
    base.criterios.verba_concentrada = 'Peça com 30% ou mais da verba do grupo.';
    const padrao: any = dadosDoCliente(base);
    assert.deepEqual(padrao.pecas[0].sinais.map((s: any) => s.tipo), ['cansaco'], 'sem a decisão, o sinal segue só interno');
    assert.equal(padrao.criterios.verba_concentrada, undefined);
    const naoBasta: any = dadosDoCliente({ ...structuredClone(base), versao_do_cliente: { verba_concentrada: 'sim' } });
    assert.equal(naoBasta.criterios.verba_concentrada, undefined, 'só true libera');
    const osiris: any = dadosDoCliente({ ...structuredClone(base), versao_do_cliente: { verba_concentrada: true } });
    assert.deepEqual(osiris.pecas[0].sinais.map((s: any) => s.tipo), ['verba_concentrada', 'cansaco']);
    assert.ok(osiris.criterios.verba_concentrada);
    assert.equal(osiris.versao_do_cliente, undefined, 'a marca não vai ao cliente');
    const respostaCliente = (dados: any) => ({ ...respostaDemo('cliente', null), semana: { ...respostaDemo('cliente', null).semana, dados } });
    const htmlOsiris = renderToStaticMarkup(createElement(PainelCriativos as any, { resposta: respostaCliente(osiris) }));
    assert.ok(htmlOsiris.includes('Fatia da verba') && htmlOsiris.includes('46%'), 'a fatia da verba aparece quando o sinal está visível');
    const htmlPadrao = renderToStaticMarkup(createElement(PainelCriativos as any, { resposta: respostaCliente(padrao) }));
    assert.ok(!htmlPadrao.includes('Fatia da verba'), 'sem o sinal visível, a fatia não aparece');
  }

  console.log('verifica-criativos-painel: OK');
} finally {
  globalThis.fetch = fetchOriginal;
}
