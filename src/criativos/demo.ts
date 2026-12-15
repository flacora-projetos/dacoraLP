/**
 * Dados INVENTADOS para revisar o painel de criativos sem banco:
 * `/criativos/demo/interno` e `/criativos/demo/cliente`.
 *
 * Loja fictícia, imagens geradas aqui mesmo (SVG), nenhum dado de cliente.
 * Os números obedecem às réguas do contrato v1 (dado suficiente e pausa
 * provisória) para que a demo não ensine nada errado.
 */
import type { AnaliseCriativos, DadosCriativos, PecaCriativa, RespostaPainelCriativos } from './tipos';
import { analiseDoCliente, dadosDoCliente } from './versao-cliente';

function imagem(rotulo: string, fundo: string, forma: string, tinta = '#1A1A1A') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">`
    + `<rect width="400" height="500" fill="${fundo}"/>`
    + `<circle cx="300" cy="140" r="90" fill="${forma}" opacity=".9"/>`
    + `<rect x="40" y="300" width="220" height="120" rx="60" fill="${forma}" opacity=".55"/>`
    + `<text x="40" y="96" font-family="system-ui,sans-serif" font-weight="800" font-size="34" fill="${tinta}">${rotulo}</text>`
    + `<text x="40" y="470" font-family="system-ui,sans-serif" font-size="18" fill="${tinta}" opacity=".7">imagem de exemplo</text>`
    + `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type Base = Omit<PecaCriativa, 'campanha' | 'conjunto' | 'motivo_sem_miniatura' | 'situacao' | 'sugestao'> & Partial<PecaCriativa>;

function venda(p: Base): PecaCriativa {
  return {
    campanha: 'Vendas | Loja Exemplo | Catálogo',
    conjunto: 'Público amplo | 25-55',
    motivo_sem_miniatura: null,
    situacao: 'sem_dado',
    sugestao: null,
    ...p,
  } as PecaCriativa;
}

function trafego(p: Base): PecaCriativa {
  return {
    campanha: 'Tráfego | Perfil do Instagram',
    conjunto: 'Seguidores parecidos',
    motivo_sem_miniatura: null,
    situacao: 'sem_dado',
    sugestao: null,
    ...p,
  } as PecaCriativa;
}

const pecasSemana1: PecaCriativa[] = [
  venda({
    anuncio_id: 'demo-v01', nome: '[28/10] Coleção mini rosas', grupo: 'vendas', formato: 'imagem',
    miniatura: { src: imagem('Mini rosas', '#FFE3D6', '#FF5A1F'), alt: 'Imagem de exemplo: arte laranja com o texto Mini rosas' },
    idade: { dias: 43, faixa: null },
    metricas: { investimento: 442.1, impressoes: 12108, cliques: 402, ctr: 3.32, cpc: 1.1, resultados: 7, custo_por_resultado: 63.16, receita: 4104, roas: 9.28 },
    situacao: 'com_dado',
  }),
  venda({
    anuncio_id: 'demo-v02', nome: '[12/11] Vídeo bastidores do ateliê', grupo: 'vendas', formato: 'video',
    miniatura: { src: imagem('Bastidores', '#DCE4F2', '#13294B'), alt: 'Imagem de exemplo: arte azul com o texto Bastidores' },
    idade: { dias: 28, faixa: null },
    metricas: { investimento: 380.5, impressoes: 9404, cliques: 268, ctr: 2.85, cpc: 1.42, resultados: 5, custo_por_resultado: 76.1, receita: 2210, roas: 5.81 },
    situacao: 'com_dado',
  }),
  venda({
    anuncio_id: 'demo-v05', nome: '[15/10] Promo frete grátis', grupo: 'vendas', formato: 'imagem',
    conjunto: 'Remarketing | 30 dias',
    miniatura: { src: imagem('Frete grátis', '#FFF1CC', '#FFB020'), alt: 'Imagem de exemplo: arte amarela com o texto Frete grátis' },
    idade: { dias: 56, faixa: null },
    metricas: { investimento: 268.4, impressoes: 12609, cliques: 116, ctr: 0.92, cpc: 2.31, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
    situacao: 'com_dado',
    sugestao: { acao: 'pausar', motivo: 'Gastou R$ 268,40 (2,3 vezes o custo médio por compra do grupo) sem nenhuma compra.', criterio: 'provisorio_2x_custo_sem_resultado' },
  }),
  venda({
    anuncio_id: 'demo-v06', nome: '[05/11] Banner Natal antecipado', grupo: 'vendas', formato: 'imagem',
    miniatura: { src: imagem('Natal', '#FFE0EA', '#FF8FB1'), alt: 'Imagem de exemplo: arte rosa com o texto Natal' },
    idade: { dias: 35, faixa: null },
    metricas: { investimento: 241.7, impressoes: 10261, cliques: 118, ctr: 1.15, cpc: 2.05, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
    situacao: 'com_dado',
    sugestao: { acao: 'pausar', motivo: 'Gastou R$ 241,70 (2,0 vezes o custo médio por compra do grupo) sem nenhuma compra.', criterio: 'provisorio_2x_custo_sem_resultado' },
  }),
  venda({
    anuncio_id: 'demo-v03', nome: '[02/12] Carrossel kit presente', grupo: 'vendas', formato: 'carrossel',
    miniatura: { src: imagem('Kit presente', '#FFE3D6', '#13294B'), alt: 'Imagem de exemplo: arte com o texto Kit presente' },
    idade: { dias: 8, faixa: null },
    metricas: { investimento: 34.2, impressoes: 1320, cliques: 21, ctr: 1.59, cpc: 1.63, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
  }),
  venda({
    anuncio_id: 'demo-v04', nome: 'Catálogo arranjos secos', grupo: 'vendas', formato: 'imagem',
    miniatura: { src: imagem('Arranjos', '#F1E4CF', '#FF5A1F'), alt: 'Imagem de exemplo: arte creme com o texto Arranjos' },
    idade: { dias: null, faixa: 'antes de 10/09' },
    metricas: { investimento: 22.8, impressoes: 980, cliques: 9, ctr: 0.92, cpc: 2.53, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
  }),
  venda({
    anuncio_id: 'demo-v07', nome: '[30/11] Vídeo depoimento cliente', grupo: 'vendas', formato: 'video',
    miniatura: null, motivo_sem_miniatura: 'A Meta não devolveu a capa deste vídeo.',
    idade: { dias: 10, faixa: null },
    metricas: { investimento: 18, impressoes: 760, cliques: 8, ctr: 1.05, cpc: 2.25, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
  }),
  venda({
    anuncio_id: 'demo-v08', nome: '[01/12] Girassóis em vaso', grupo: 'vendas', formato: 'imagem',
    miniatura: { src: imagem('Girassóis', '#FFF1CC', '#FF5A1F'), alt: 'Imagem de exemplo: arte amarela com o texto Girassóis' },
    idade: { dias: 9, faixa: null },
    metricas: { investimento: 12.5, impressoes: null, cliques: null, ctr: null, cpc: null, resultados: 0, custo_por_resultado: null, receita: null, roas: null },
  }),
  venda({
    anuncio_id: 'demo-v09', nome: '[04/12] Coroa de porta', grupo: 'vendas', formato: 'imagem',
    miniatura: { src: imagem('Coroa', '#DCE4F2', '#FFB020'), alt: 'Imagem de exemplo: arte azul-clara com o texto Coroa' },
    idade: { dias: 6, faixa: null },
    metricas: { investimento: 6.9, impressoes: 410, cliques: 3, ctr: 0.73, cpc: 2.3, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
  }),
  venda({
    anuncio_id: 'demo-v10', nome: '[07/12] Centro de mesa', grupo: 'vendas', formato: 'desconhecido',
    miniatura: { src: imagem('Centro', '#FFE0EA', '#13294B'), alt: 'Imagem de exemplo: arte rosa com o texto Centro' },
    idade: { dias: 3, faixa: null },
    metricas: { investimento: 4.1, impressoes: 190, cliques: 1, ctr: 0.53, cpc: 4.1, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 },
  }),
  trafego({
    anuncio_id: 'demo-t01', nome: '[20/11] Reels bastidores do ateliê', grupo: 'trafego_perfil', formato: 'video',
    miniatura: { src: imagem('Reels', '#13294B', '#FFB020', '#FFF8EE'), alt: 'Imagem de exemplo: arte azul-marinho com o texto Reels' },
    idade: { dias: 20, faixa: null },
    metricas: { investimento: 96.4, impressoes: 18530, cliques: 507, ctr: 2.74, cpc: 0.19, resultados: 412, custo_por_resultado: 0.23 },
    situacao: 'com_dado',
  }),
  trafego({
    anuncio_id: 'demo-t02', nome: '[08/12] Reels arranjo de mesa', grupo: 'trafego_perfil', formato: 'video',
    miniatura: { src: imagem('Mesa posta', '#FFE3D6', '#FF8FB1'), alt: 'Imagem de exemplo: arte com o texto Mesa posta' },
    idade: { dias: 2, faixa: null },
    metricas: { investimento: 8.4, impressoes: 1310, cliques: 0, ctr: 0, cpc: null, resultados: 0, custo_por_resultado: null },
  }),
  trafego({
    anuncio_id: 'demo-t03', nome: '[08/12] Foto vitrine da loja', grupo: 'trafego_perfil', formato: 'imagem',
    miniatura: { src: imagem('Vitrine', '#F1E4CF', '#13294B'), alt: 'Imagem de exemplo: arte creme com o texto Vitrine' },
    idade: { dias: 2, faixa: null },
    metricas: { investimento: 6.1, impressoes: 980, cliques: 0, ctr: 0, cpc: null, resultados: 0, custo_por_resultado: null },
  }),
  trafego({
    anuncio_id: 'demo-t04', nome: '[09/12] Carrossel antes e depois', grupo: 'trafego_perfil', formato: 'carrossel',
    miniatura: null, motivo_sem_miniatura: 'Carrossel sem imagem de capa.',
    idade: { dias: 1, faixa: null },
    metricas: { investimento: 11.2, impressoes: 1650, cliques: 22, ctr: 1.33, cpc: 0.51, resultados: 9, custo_por_resultado: 1.24 },
  }),
  {
    anuncio_id: 'demo-c01', nome: '[25/11] Vídeo carrinho abandonado', grupo: 'checkout', formato: 'video',
    campanha: 'Finalização | Remarketing de carrinho', conjunto: 'Carrinho 7 dias',
    miniatura: { src: imagem('Carrinho', '#FFE0EA', '#FF5A1F'), alt: 'Imagem de exemplo: arte rosa com o texto Carrinho' },
    motivo_sem_miniatura: null,
    idade: { dias: 15, faixa: null },
    metricas: { investimento: 58.3, impressoes: 2410, cliques: 61, ctr: 2.53, cpc: 0.96, resultados: 14, custo_por_resultado: 4.16, frequencia: 3.4, fatia_da_verba: 1 },
    situacao: 'com_dado',
    sugestao: null,
    /* Sinais (11/12/2026): exemplo dos dois tipos; "verba concentrada" some na versão do cliente. */
    sinais: [
      { tipo: 'cansaco', texto: 'No ar há 15 dias e cada pessoa já viu 3,4 vezes nesta semana: o público pode estar cansando da peça.' },
      { tipo: 'verba_concentrada', texto: 'Levou 100% da verba de Finalizações de compra (exemplo de demonstração).' },
    ],
  },
  {
    anuncio_id: 'demo-s01', nome: '[06/12] Link para a página de Natal', grupo: 'trafego_site__link_click', formato: 'imagem',
    campanha: 'Tráfego | Site | Natal', conjunto: 'Interesses decoração',
    miniatura: { src: imagem('Site', '#DCE4F2', '#FF5A1F'), alt: 'Imagem de exemplo: arte azul-clara com o texto Site' },
    motivo_sem_miniatura: null,
    idade: { dias: 4, faixa: null },
    metricas: { investimento: 14.6, impressoes: 2050, cliques: 0, ctr: 0, cpc: null, resultados: 0, custo_por_resultado: null },
    situacao: 'sem_dado',
    sugestao: null,
  },
];

const dadosSemana1: DadosCriativos = {
  versao: 1,
  cliente: { slug: 'loja_exemplo', nome: 'Loja Exemplo' },
  periodo: { inicio: '2026-12-03', fim: '2026-12-09', rotulo: '03/12 a 09/12' },
  moeda: 'BRL',
  fonte: 'Meta Ads (atribuição da plataforma)',
  resumo: { investimento: 1626.2, anuncios: 16, com_dado: 6, sem_dado: 10 },
  grupos: [
    {
      id: 'vendas', categoria: 'vendas', rotulo: 'Campanhas de venda',
      resultado: { chave: 'omni_purchase', rotulo: 'Compras', custo_rotulo: 'Custo por compra' },
      investimento: 1431.2, resultados: 12, receita: 6314,
      custo_medio_por_resultado: 119.27, ctr_medio: 1.98, cpc_medio: 1.53,
    },
    {
      id: 'trafego_perfil', categoria: 'trafego_perfil', rotulo: 'Tráfego para o Instagram',
      resultado: { chave: 'profile_visit', rotulo: 'Visitas ao perfil', custo_rotulo: 'Custo por visita' },
      investimento: 122.1, resultados: 421, receita: null,
      custo_medio_por_resultado: 0.29, ctr_medio: 2.33, cpc_medio: 0.21,
    },
    {
      id: 'trafego_site__link_click', categoria: 'trafego_site', rotulo: 'Tráfego para o site · cliques no link',
      resultado: { chave: 'link_click', rotulo: 'Cliques no link', custo_rotulo: 'Custo por clique no link' },
      investimento: 14.6, resultados: 0, receita: null,
      custo_medio_por_resultado: null, ctr_medio: 0, cpc_medio: null,
    },
    {
      id: 'checkout', categoria: 'checkout', rotulo: 'Finalização de compra',
      resultado: { chave: 'initiate_checkout', rotulo: 'Finalizações de compra', custo_rotulo: 'Custo por finalização' },
      investimento: 58.3, resultados: 14, receita: null,
      custo_medio_por_resultado: 4.16, ctr_medio: 2.53, cpc_medio: 0.96,
    },
  ],
  pecas: pecasSemana1,
  criterios: {
    dado_suficiente: 'Um anúncio tem dado suficiente quando já gastou pelo menos R$ 20 e, além disso, trouxe pelo menos um resultado ou gastou o custo médio de um resultado do grupo dele.',
    pausa: 'Sugerimos pausar anúncios de venda, de cadastro ou de finalização de compra que gastaram 2 vezes o custo médio por resultado do grupo sem nenhum resultado. Nunca o único anúncio do conjunto, nem o que mais trouxe resultados.',
    provisorio: true,
    finalizacao: 'Pessoa que chegou ao pagamento na loja. Ainda não é venda.',
    verba_concentrada: 'Marcamos quando uma peça leva 30% ou mais da verba do grupo com clique mais caro e taxa de cliques menor que a média do grupo.',
    cansaco: 'Marcamos quando uma peça no ar há 14 dias ou mais é vista 3 vezes ou mais por pessoa na semana, ou quando o custo por resultado piorou 30% ou mais em relação à semana anterior.',
  },
  avisos: [
    'Compras e receita são as que a Meta atribui ao anúncio; podem ser diferentes do painel da loja.',
    'A idade de 1 peça é uma faixa: ela foi criada antes do período que a Meta guarda.',
    'Tráfego para o site · cliques no link: nenhum resultado na semana, então o anúncio do grupo fica sem dado suficiente.',
  ],
};

const analiseSemana1: AnaliseCriativos = {
  modelo: 'claude-sonnet-5-5',
  gerada_em: '2026-12-10T12:00:00Z',
  resumo_semana: 'Semana boa nas vendas: 12 compras e R$ 6.314 em receita, com retorno de 4,4 vezes o investido. Duas peças trouxeram todas as compras, e o vídeo de bastidores segue levando muita gente ao Instagram.',
  destaques: [
    { anuncio_id: 'demo-v01', por_que: 'A compra mais barata da semana (R$ 63) e a peça que mais vendeu: 7 compras e R$ 4.104 em receita.' },
    { anuncio_id: 'demo-v02', por_que: 'Vídeo de bastidores com 5 compras; quase 3 de cada 100 pessoas que viram clicaram.' },
    { anuncio_id: 'demo-t01', por_que: '412 visitas ao perfil a R$ 0,23 cada: o vídeo que mais trouxe gente para o Instagram.' },
  ],
  o_que_produzir: [
    'Mais vídeos curtos mostrando o ateliê e as mãos montando os arranjos.',
    'Fotos de produto em close com fundo claro, como a das mini rosas.',
    'Uma versão em vídeo do kit presente, que ainda não rodou o bastante para dar veredito.',
  ],
  sem_dado: 'Dez peças gastaram pouco nesta semana para dar veredito: não quer dizer que sejam ruins, só que ainda não rodaram o bastante.',
  pausar_substituir: [
    { anuncio_id: 'demo-v05', por_que: 'Gastou mais que o dobro do custo de uma compra e não vendeu; quem vê o frete grátis clica pouco.', substituir_por: 'Foto em close das mini rosas, com o frete grátis num selo pequeno.' },
    { anuncio_id: 'demo-v06', por_que: 'Arte de Natal cedo demais: muita gente viu, pouca clicou e ninguém comprou.', substituir_por: 'Vídeo curto do kit presente sendo embalado.' },
  ],
  notas_internas: 'Conferir com a Fernanda se o Banner Natal vai ser trocado pela arte nova de 12/12.',
  uso: { tokens_entrada: 6120, tokens_saida: 840, custo_usd: 0.031 },
  resumo_whatsapp: 'Loja Exemplo, 03/12 a 09/12: 12 compras, R$ 6.314 de receita. Mini rosas e bastidores puxaram as vendas. 2 sugestões de pausa no painel.',
};

/* Público novo × quem já conhece a marca (11/12/2026): as duas peças que mais venderam rodam
   em quem já visitou a loja; o resto, em público novo. Subtotais somados das próprias peças,
   como o OpenClaw faz. "Catálogo arranjos secos" foi pausado pela equipe na semana. */
const BASE_DEMO = new Set(['demo-v01', 'demo-v02']);
const ROTULOS_PUBLICO = { novo: 'Público novo', base: 'Quem já conhece a marca' } as const;
for (const peca of pecasSemana1) {
  if (peca.grupo !== 'vendas') continue;
  peca.publico = BASE_DEMO.has(peca.anuncio_id) ? 'base' : 'novo';
  if (peca.anuncio_id === 'demo-v04') peca.pausado = true;
}
dadosSemana1.grupos[0].publicos = (['novo', 'base'] as const).map(id => {
  const lado = pecasSemana1.filter(p => p.grupo === 'vendas' && p.publico === id);
  const soma = (campo: 'investimento' | 'resultados' | 'receita') =>
    Math.round(100 * lado.reduce((t, p) => t + (p.metricas[campo] ?? 0), 0)) / 100;
  const investimento = soma('investimento');
  const resultados = soma('resultados');
  return {
    id, rotulo: ROTULOS_PUBLICO[id], anuncios: lado.length, investimento, resultados,
    custo_por_resultado: resultados > 0 ? investimento / resultados : null, receita: soma('receita'),
  };
});
dadosSemana1.criterios.publicos = 'Público novo: quem ainda não conhece a loja. Quem já conhece a marca: quem visitou o perfil ou o site ou já comprou. A Meta não separa cliente novo de cliente que já comprou.';

/* Blocos opcionais (Avlon, 11/12/2026), também inventados: peça nova, peça em vários públicos,
   resumo por linha, Instagram orgânico e total da loja ao lado das compras da Meta. */
{
  const t02 = pecasSemana1.find(p => p.anuncio_id === 'demo-t02');
  if (t02) t02.estreante = true;
  const t03 = pecasSemana1.find(p => p.anuncio_id === 'demo-t03');
  if (t03) t03.estreante = true;
  const t01 = pecasSemana1.find(p => p.anuncio_id === 'demo-t01');
  if (t01) {
    t01.publicos = [
      { anuncio_id: 'demo-t01', conjunto: 'Seguidores parecidos (SP)', investimento: 60.1, resultados: 260 },
      { anuncio_id: 'demo-t01b', conjunto: 'Seguidores parecidos (RJ)', investimento: 34.6, resultados: 152 },
    ];
    t01.linha = 'Arranjos';
  }
  const v01 = pecasSemana1.find(p => p.anuncio_id === 'demo-v01');
  if (v01) v01.linha = 'Mini rosas';
  dadosSemana1.criterios.estreantes = 'Peça no ar há menos de 7 dias. A Meta ainda está aprendendo a quem mostrar, então ela não é julgada nesta semana.';
  dadosSemana1.criterios.mesma_peca = 'Quando a mesma peça roda em mais de um público, ela aparece uma vez, com a soma, e abre por público.';
  dadosSemana1.linhas = [
    { nome: 'Mini rosas', investimento: 842.3, anuncios: 3, por_grupo: [{ grupo: 'vendas', rotulo: 'Campanhas de venda', resultado_rotulo: 'Compras', investimento: 842.3, resultados: 8 }], lider_anuncio_id: 'demo-v01' },
    { nome: 'Arranjos', investimento: 311.5, anuncios: 4, por_grupo: [{ grupo: 'trafego_perfil', rotulo: 'Tráfego para o perfil', resultado_rotulo: 'Visitas ao perfil', investimento: 211.5, resultados: 640 }, { grupo: 'vendas', rotulo: 'Campanhas de venda', resultado_rotulo: 'Compras', investimento: 100, resultados: 1 }], lider_anuncio_id: 'demo-t01' },
    { nome: 'Ofertas e institucional', investimento: 402.0, anuncios: 5, por_grupo: [{ grupo: 'vendas', rotulo: 'Campanhas de venda', resultado_rotulo: 'Compras', investimento: 402, resultados: 3 }], lider_anuncio_id: null },
  ];
  dadosSemana1.organico = {
    fonte: 'Instagram (orgânico)', publicacoes: 4, completo: true,
    criterio: 'Publicações da semana com mais interações (curtidas, comentários, salvamentos e compartilhamentos).',
    posts: [
      { id: 'demo-ig1', tipo: 'Reel', data: '2026-12-05', titulo: 'Montando o arranjo de Natal em 30 segundos', link: null, miniatura: { src: imagem('Reel', '#F2D7C9', '#C0392B'), alt: 'Post de exemplo' }, metricas: { visualizacoes: 5400, alcance: 3900, interacoes: 412, curtidas: 350, comentarios: 22, salvamentos: 31, compartilhamentos: 9 } },
      { id: 'demo-ig2', tipo: 'Carrossel', data: '2026-12-08', titulo: 'Cinco ideias de presente até R$ 100', link: null, miniatura: null, metricas: { visualizacoes: 2100, alcance: 1500, interacoes: 96, curtidas: 80, comentarios: 4, salvamentos: 10, compartilhamentos: 2 } },
    ],
  };
  dadosSemana1.loja = {
    fonte: 'Google Analytics da loja', compras: 31, receita: 8920.4,
    origem_facebook_instagram: { compras: 4, receita: 1100 },
    explicacao: 'Total de vendas da loja na semana, de qualquer origem. Não se soma às compras da Meta: as duas medem coisas diferentes, e a Meta só enxerga parte das vendas que os anúncios ajudam a fazer.',
  };
  analiseSemana1.organico_para_anuncio = [
    { post_id: 'demo-ig1', por_que: 'O reel do arranjo teve o maior alcance da semana e mostra o produto em uso: bom candidato para anúncio de topo.' },
  ];
}

/* Semana anterior: menos anúncios e SEM análise, para mostrar a página só com números. */
const pecasSemana0: PecaCriativa[] = [
  { ...pecasSemana1[0], metricas: { investimento: 398.2, impressoes: 11020, cliques: 351, ctr: 3.19, cpc: 1.13, resultados: 5, custo_por_resultado: 79.64, receita: 2950, roas: 7.41 }, idade: { dias: 36, faixa: null }, situacao: 'com_dado', sugestao: null },
  { ...pecasSemana1[1], metricas: { investimento: 311.9, impressoes: 8120, cliques: 201, ctr: 2.48, cpc: 1.55, resultados: 3, custo_por_resultado: 103.97, receita: 1340, roas: 4.3 }, idade: { dias: 21, faixa: null }, situacao: 'com_dado', sugestao: null },
  { ...pecasSemana1[2], metricas: { investimento: 102.0, impressoes: 4400, cliques: 44, ctr: 1.0, cpc: 2.32, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 }, idade: { dias: 49, faixa: null }, situacao: 'sem_dado', sugestao: null },
  { ...pecasSemana1[5], metricas: { investimento: 40.3, impressoes: 1500, cliques: 14, ctr: 0.93, cpc: 2.88, resultados: 0, custo_por_resultado: null, receita: 0, roas: 0 }, situacao: 'sem_dado', sugestao: null },
  { ...pecasSemana1[10], metricas: { investimento: 88.0, impressoes: 16900, cliques: 470, ctr: 2.78, cpc: 0.19, resultados: 371, custo_por_resultado: 0.24 }, idade: { dias: 13, faixa: null }, situacao: 'com_dado', sugestao: null },
];

const dadosSemana0: DadosCriativos = {
  ...dadosSemana1,
  periodo: { inicio: '2026-11-26', fim: '2026-12-02', rotulo: '26/11 a 02/12' },
  resumo: { investimento: 940.4, anuncios: 5, com_dado: 3, sem_dado: 2 },
  grupos: [
    { ...dadosSemana1.grupos[0], publicos: undefined, investimento: 852.4, resultados: 8, receita: 4290, custo_medio_por_resultado: 106.55, ctr_medio: 2.25, cpc_medio: 1.4 },
    { ...dadosSemana1.grupos[1], investimento: 88.0, resultados: 371, receita: null, custo_medio_por_resultado: 0.24, ctr_medio: 2.78, cpc_medio: 0.19 },
  ],
  pecas: pecasSemana0.map(({ publico: _publico, pausado: _pausado, ...peca }) => peca),
  avisos: ['A análise desta semana não foi gerada; os números abaixo foram conferidos normalmente.'],
};

/* Mês fechado (15/12/2026): os números da semana 1 vistos como novembro, sem sugestão de pausa
   (o mês não sugere; a pausa sai da semana). */
const dadosMes: DadosCriativos = {
  ...structuredClone(dadosSemana1),
  periodo: { inicio: '2026-11-01', fim: '2026-11-30', rotulo: 'novembro de 2026', tipo: 'mes' },
};
dadosMes.pecas = dadosMes.pecas.map(peca => ({ ...peca, sugestao: null }));
dadosMes.criterios = {
  ...dadosMes.criterios,
  pausa: 'O painel do mês não sugere pausa: as sugestões saem no painel de cada semana.',
  estreantes: 'Peça no ar há menos de 7 dias. A Meta ainda está aprendendo a quem mostrar, então ela não é julgada neste mês.',
};
const analiseMes: AnaliseCriativos = {
  ...structuredClone(analiseSemana1),
  resumo_semana: 'Novembro foi um bom mês nas vendas: duas peças sustentaram as compras do mês inteiro, e o vídeo de bastidores seguiu trazendo gente ao Instagram.',
  sem_dado: 'Dez peças gastaram pouco no mês para dar veredito: não quer dizer que sejam ruins, só que ainda não rodaram o bastante.',
  pausar_substituir: [],
};

const SEMANAS = [
  { semana_inicio: '2026-12-03', semana_fim: '2026-12-09', dados: dadosSemana1, analise: analiseSemana1 },
  { semana_inicio: '2026-11-26', semana_fim: '2026-12-02', dados: dadosSemana0, analise: null },
];
const MESES = [
  { semana_inicio: '2026-11-01', semana_fim: '2026-11-30', dados: dadosMes, analise: analiseMes },
];

/** Monta a mesma resposta que a rota devolveria, já sem o interno na versão do cliente. */
/** `semanaPedida` aceita também "mes:AAAA-MM", o valor que o seletor usa para o mês. */
export function respostaDemo(versao: 'interna' | 'cliente', semanaPedida: string | null): RespostaPainelCriativos {
  const mes = semanaPedida?.startsWith('mes:') ? MESES.find(m => m.semana_inicio === `${semanaPedida.slice(4)}-01`) : undefined;
  const escolhida = mes ?? SEMANAS.find(s => s.semana_inicio === semanaPedida) ?? SEMANAS[0];
  const dados = structuredClone(escolhida.dados);
  const analise = escolhida.analise ? structuredClone(escolhida.analise) : null;
  return {
    versao,
    cliente: { slug: 'loja_exemplo', nome: 'Loja Exemplo' },
    semanas: SEMANAS.map(s => ({ semana_inicio: s.semana_inicio, semana_fim: s.semana_fim })),
    meses: MESES.map(m => ({ semana_inicio: m.semana_inicio, semana_fim: m.semana_fim })),
    semana: {
      tipo: mes ? 'mes' : 'semana',
      semana_inicio: escolhida.semana_inicio,
      semana_fim: escolhida.semana_fim,
      dados: versao === 'cliente' ? dadosDoCliente(dados) : dados,
      analise: versao === 'cliente' ? analiseDoCliente(analise) : analise,
    },
  };
}
