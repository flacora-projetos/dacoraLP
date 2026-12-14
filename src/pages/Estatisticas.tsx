/**
 * `/estatisticas` — uso e retenção das páginas da Dácora (pedido do PO, 26/11/2026).
 *
 * Só a equipe (mesma lista do painel de relatórios, conferida no servidor). A
 * própria página também é contada. Números vêm prontos do servidor
 * (`api/_visitas-resumo.ts`); aqui só se desenha.
 *
 * Visual "Boca do Povo" com a marca Dácora (PO, 14/12/2026; prévia em
 * `docs/previas-boca-do-povo/estatisticas.html`), títulos em Familjen Grotesk.
 * O quadro de pontos (`PontosPorArea`) só redesenha os números do resumo.
 */
import { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { obterSupabase } from '../painel/supabase';
import { usaPaginaPrivada } from '../painel/usaPaginaPrivada';
import { useAnunciarVisita } from '../visitas';
import './estatisticas.css';

interface Pessoa { pessoa: string; equipe: boolean; visitas30: number; diasAtivos30: number; semanasAtivas4: number; ultima: string }
interface Area {
  area: string;
  visitas7: number; visitas30: number; pessoas7: number; pessoas30: number;
  retencao: { semanaAnterior: number; voltaram: number };
  semanas: Array<{ semana: string; pessoas: number; visitas: number }>;
  diario: Array<{ dia: string; visitas: number }>;
  pessoas: Pessoa[];
}
interface Relatorio { relatorio: string; aberturasCliente: number; visitantesCliente: number; primeiraCliente: string | null; ultimaCliente: string | null; aberturasEquipe: number }
interface Resumo { geradoEm: string; areas: Area[]; relatorios: Relatorio[] }

/** Ordem e nomes de gente. Área sem nenhuma visita ainda aparece com zero. */
const AREAS: Array<[string, string]> = [
  ['painel-relatorios', 'Painel de relatórios'],
  ['reunioes', 'Reuniões'],
  ['propostas', 'Propostas'],
  ['fluxo', 'Dácora Fluxo'],
  ['painel-black', 'Painel da Black (Sant’Alberti)'],
  ['relatorio-cliente', 'Relatório do cliente (link do mensal)'],
  ['estatisticas', 'Esta página'],
];
const AREAS_EQUIPE = AREAS.filter(([chave]) => chave !== 'relatorio-cliente');

const FONTES_ID = 'dce-fontes-boca-do-povo';
const FONTES_URL = 'https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500..700&family=Inter+Tight:wght@400;500;600;700&display=swap';

function useFontesBocaDoPovo() {
  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById(FONTES_ID)) return;
    const link = document.createElement('link');
    link.id = FONTES_ID;
    link.rel = 'stylesheet';
    link.href = FONTES_URL;
    document.head.appendChild(link);
  }, []);
}

const quando = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
const diaCurto = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const mesDe = (ref: string) => {
  const [cliente, mes] = ref.split('/');
  return { cliente, mes: mes ? `${mes.slice(5, 7)}/${mes.slice(0, 4)}` : '' };
};
const nomeDaPessoa = (p: string) => (p.startsWith('visitante:') ? `Navegador sem login (${p.slice(10)})` : p);
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const menosMovimento = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function vazia(area: string): Area {
  return { area, visitas7: 0, visitas30: 0, pessoas7: 0, pessoas30: 0, retencao: { semanaAnterior: 0, voltaram: 0 }, semanas: [], diario: [], pessoas: [] };
}

/** Marca `.ve` quando o elemento entra na tela (as colunas crescem, os carimbos batem). */
function useEntrada<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visto, definirVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || visto) return;
    if (menosMovimento() || typeof IntersectionObserver === 'undefined') { definirVisto(true); return; }
    const vigia = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) { definirVisto(true); vigia.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    vigia.observe(el);
    return () => vigia.disconnect();
  }, [visto]);
  return { ref, visto };
}

/* ------------------------------------------------------------------ */
/* O quadro de pontos: cada ponto é uma visita (ou N, se forem muitas). */

interface LinhaPontos { chave: string; nome: string; visitas: number; pessoas: number }

const MAX_PONTOS = 1200;

function PontosPorArea({ linhas, aoEscolher }: { linhas: LinhaPontos[]; aoEscolher: (chave: string) => void }) {
  const campo = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const etiquetas = useRef<Array<HTMLButtonElement | null>>([]);
  const [modo, definirModo] = useState<'area' | 'mistura'>('mistura');
  const [destaque, definirDestaque] = useState(-1);
  const controle = useRef<{ modo: (m: 'area' | 'mistura') => void; realcar: (k: number) => void } | null>(null);

  const total = linhas.reduce((s, l) => s + l.visitas, 0);
  const unidade = Math.max(1, Math.ceil(total / MAX_PONTOS));
  const pontosDa = (v: number) => (v > 0 ? Math.max(1, Math.round(v / unidade)) : 0);

  useEffect(() => {
    const caixa = campo.current;
    const canvas = tela.current;
    const ctx = canvas?.getContext('2d');
    if (!caixa || !canvas || !ctx) return;
    const calmo = menosMovimento();
    const contagens = linhas.map((l) => pontosDa(l.visitas));
    const N = contagens.reduce((s, n) => s + n, 0);
    const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
    const ax = new Float32Array(N), ay = new Float32Array(N), sx = new Float32Array(N), sy = new Float32Array(N), fase = new Float32Array(N);
    const dono = new Uint8Array(N);
    let faixas: Array<{ topo: number; base: number }> = [];
    let W = 0, H = 0, R = 3.4, PASSO = 10;
    let modoAtual: 'area' | 'mistura' = calmo ? 'area' : 'mistura';
    let realce = -1, mx = -9999, my = -9999, rodando = false, visivel = true, iniciou = calmo, quadro = 0;
    let semente = 7;
    const aleatorio = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };
    { let i = 0; contagens.forEach((n, k) => { for (let j = 0; j < n; j++) { dono[i] = k; fase[i] = aleatorio() * 6.283; i++; } }); }

    function medir() {
      const largura = caixa!.clientWidth;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const largo = largura >= 700;
      PASSO = largo ? 10 : 7; R = largo ? 3.4 : 2.5;
      const porLinha = Math.max(10, Math.floor(largura / PASSO));
      const maior = Math.max(1, ...contagens);
      const fileiras = Math.max(largo ? 3 : 2, Math.ceil(maior / porLinha));
      const folga = largo ? 20 : 16;
      let yy = 0, i = 0;
      faixas = [];
      contagens.forEach((n, k) => {
        const topo = yy;
        const rotulo = etiquetas.current[k];
        if (rotulo) rotulo.style.top = `${topo}px`;
        const y0 = topo + (rotulo?.offsetHeight ?? 24) + (largo ? 10 : 8);
        for (let j = 0; j < n; j++, i++) {
          ax[i] = R + Math.floor(j / fileiras) * PASSO;
          ay[i] = y0 + R + (j % fileiras) * PASSO;
        }
        yy = y0 + (n > 0 ? fileiras * PASSO : 0) + folga;
        faixas.push({ topo, base: yy });
      });
      W = largura; H = Math.round(yy - folga + 4);
      for (let q = 0; q < N; q++) { sx[q] = R + aleatorio() * Math.max(1, W - 2 * R); sy[q] = R + aleatorio() * Math.max(1, H - 2 * R); }
      canvas!.width = Math.round(W * dpr); canvas!.height = Math.round(H * dpr);
      canvas!.style.height = `${H}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const alvo: [number, number] = [0, 0];
    function alvoDe(i: number, t: number) {
      if (modoAtual === 'area') { alvo[0] = ax[i]; alvo[1] = ay[i]; }
      else { alvo[0] = sx[i] + Math.sin(t * 0.0006 + fase[i]) * 10; alvo[1] = sy[i] + Math.cos(t * 0.0005 + fase[i]) * 8; }
      return alvo;
    }
    function noAlvo() { for (let i = 0; i < N; i++) { const p = alvoDe(i, 0); x[i] = p[0]; y[i] = p[1]; vx[i] = vy[i] = 0; } }
    function desenhar() {
      ctx!.clearRect(0, 0, W, H);
      for (let passe = 0; passe < 2; passe++) {
        ctx!.beginPath();
        for (let i = 0; i < N; i++) {
          if ((passe === 0) === (dono[i] === realce)) continue;
          ctx!.moveTo(x[i] + R, y[i]); ctx!.arc(x[i], y[i], R, 0, 6.2832);
        }
        ctx!.fillStyle = passe === 0 ? (realce >= 0 ? 'rgba(122,133,153,.55)' : '#7A8599') : '#FF5A1F';
        ctx!.fill();
      }
    }
    function passo(t: number) {
      let energia = 0;
      const raio = W >= 700 ? 70 : 54, raio2 = raio * raio;
      for (let i = 0; i < N; i++) {
        const p = alvoDe(i, t);
        let fx = (p[0] - x[i]) * 0.045, fy = (p[1] - y[i]) * 0.045;
        const dx = x[i] - mx, dy = y[i] - my, d2 = dx * dx + dy * dy;
        if (d2 < raio2 && d2 > 0.01) { const d = Math.sqrt(d2), f = (1 - d / raio) * 3.2; fx += (dx / d) * f; fy += (dy / d) * f; }
        vx[i] = (vx[i] + fx) * 0.82; vy[i] = (vy[i] + fy) * 0.82;
        x[i] += vx[i]; y[i] += vy[i];
        energia += Math.abs(vx[i]) + Math.abs(vy[i]);
      }
      desenhar();
      if (visivel && (modoAtual === 'mistura' || energia > 0.6 || mx > -9000)) quadro = requestAnimationFrame(passo);
      else rodando = false;
    }
    function acordar() {
      if (calmo) { noAlvo(); desenhar(); return; }
      if (!rodando && visivel) { rodando = true; quadro = requestAnimationFrame(passo); }
    }
    function realcar(k: number) {
      if (realce === k) return;
      realce = k;
      definirDestaque(k);
      if (calmo || !rodando) desenhar();
    }
    function mudar(m: 'area' | 'mistura') {
      modoAtual = m;
      definirModo(m);
      if (m === 'mistura') realcar(-1);
      acordar();
    }
    function remedir() {
      medir();
      if (calmo) { noAlvo(); desenhar(); }
      else if (iniciou) acordar();
      else { for (let q = 0; q < N; q++) { x[q] = sx[q]; y[q] = sy[q]; } desenhar(); }
    }
    controle.current = { modo: mudar, realcar };
    const faixaEm = (py: number) => faixas.findIndex((f) => py >= f.topo && py < f.base);

    const aoMover = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
      if (modoAtual === 'area') realcar(faixaEm(my));
      acordar();
    };
    const aoSair = () => { mx = my = -9999; realcar(-1); acordar(); };
    let soltar: number | undefined;
    const aoTocar = (e: PointerEvent) => {
      aoMover(e);
      if (e.pointerType !== 'mouse') { clearTimeout(soltar); soltar = window.setTimeout(() => { mx = my = -9999; acordar(); }, 450); }
    };
    caixa.addEventListener('pointermove', aoMover);
    caixa.addEventListener('pointerleave', aoSair);
    caixa.addEventListener('pointerdown', aoTocar);

    medir();
    let vigia: IntersectionObserver | undefined;
    let comeco: number | undefined;
    const aoMudarAba = () => { visivel = !document.hidden; if (visivel) acordar(); };
    if (calmo) { noAlvo(); desenhar(); definirModo('area'); }
    else {
      for (let i = 0; i < N; i++) { x[i] = sx[i]; y[i] = sy[i]; }
      desenhar();
      let primeira = true;
      vigia = new IntersectionObserver((entradas) => {
        visivel = entradas.some((e) => e.isIntersecting);
        if (!visivel) return;
        if (primeira) { primeira = false; iniciou = true; comeco = window.setTimeout(() => mudar('area'), 650); }
        acordar();
      }, { threshold: 0.2 });
      vigia.observe(caixa);
      document.addEventListener('visibilitychange', aoMudarAba);
    }
    let espera: number | undefined;
    const aoRedimensionar = () => { clearTimeout(espera); espera = window.setTimeout(remedir, 120); };
    window.addEventListener('resize', aoRedimensionar);
    void document.fonts?.ready.then(remedir);

    return () => {
      cancelAnimationFrame(quadro);
      clearTimeout(espera); clearTimeout(comeco); clearTimeout(soltar);
      vigia?.disconnect();
      document.removeEventListener('visibilitychange', aoMudarAba);
      window.removeEventListener('resize', aoRedimensionar);
      caixa.removeEventListener('pointermove', aoMover);
      caixa.removeEventListener('pointerleave', aoSair);
      caixa.removeEventListener('pointerdown', aoTocar);
      controle.current = null;
    };
    // Os números só mudam quando o resumo muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linhas]);

  return (
    <section className={`dce-palco${modo === 'mistura' ? ' dce-misturado' : ''}`} aria-labelledby="dce-t-pontos">
      <div className="dce-palco-cab">
        <div>
          <h2 className="dce-disp" id="dce-t-pontos">{unidade === 1 ? 'Cada ponto é uma visita.' : `Cada ponto são ${unidade} visitas.`}</h2>
          <p>Os últimos 30 dias, área por área. Passe o mouse ou toque numa linha para destacar; clique no nome para ir até a área.</p>
        </div>
        <div className="dce-alterna" role="group" aria-label="Arrumação dos pontos">
          <button type="button" aria-pressed={modo === 'area'} onClick={() => controle.current?.modo('area')}>Por área</button>
          <button type="button" aria-pressed={modo === 'mistura'} onClick={() => controle.current?.modo('mistura')}>Tudo junto</button>
        </div>
      </div>
      <div className="dce-campo" ref={campo}>
        <canvas ref={tela} aria-hidden="true" />
        <div className="dce-etiquetas">
          {linhas.map((l, k) => (
            <button
              key={l.chave}
              type="button"
              ref={(el) => { etiquetas.current[k] = el; }}
              className={`dce-etiqueta${destaque === k ? ' dce-ativa' : ''}`}
              aria-label={`${l.nome}: ${plural(l.visitas, 'visita', 'visitas')} e ${plural(l.pessoas, 'pessoa', 'pessoas')} em 30 dias. Ir para a área.`}
              onPointerEnter={() => controle.current?.realcar(k)}
              onFocus={() => controle.current?.realcar(k)}
              onBlur={() => controle.current?.realcar(-1)}
              onClick={() => aoEscolher(l.chave)}
            >
              <b>{l.nome}</b>
              <span>{plural(l.visitas, 'visita', 'visitas')} · {plural(l.pessoas, 'pessoa', 'pessoas')}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="dce-palco-rodape">
        <span><i />{unidade === 1 ? '1 ponto = 1 visita' : `1 ponto = ${unidade} visitas`}</span>
        <span><i className="dce-l" />área em destaque</span>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function ticks(maior: number) {
  const passo = maior <= 4 ? 1 : maior <= 8 ? 2 : maior <= 20 ? 5 : maior <= 50 ? 10 : 25;
  const topo = Math.max(passo, Math.ceil(maior / passo) * passo);
  const t: number[] = [];
  for (let v = 0; v <= topo; v += passo) t.push(v);
  return { topo, t };
}

function Semanas({ semanas }: { semanas: Area['semanas'] }) {
  const { topo, t } = ticks(Math.max(1, ...semanas.map((s) => s.pessoas)));
  const ultima = semanas.length - 1;
  return (
    <figure className="dce-semanas-fig">
      <figcaption>
        <span className="dce-rotulo">Pessoas por semana · últimas {semanas.length} semanas</span>
        <span className="dce-chave"><i className="dce-ch-base" />semanas anteriores <i className="dce-ch-atual" />esta semana</span>
      </figcaption>
      <div className="dce-semanas" aria-label={`Pessoas por semana, últimas ${semanas.length} semanas`}>
        <div className="dce-grade" aria-hidden="true">
          {t.map((v) => <span key={v} className="dce-eixo" style={{ bottom: `${(v / topo) * 100}%` }}><i>{v}</i></span>)}
        </div>
        <div className="dce-colunas" style={{ gridTemplateColumns: `repeat(${semanas.length}, minmax(0, 1fr))` }}>
          {semanas.map((s, i) => {
            const dica = `Semana de ${diaCurto(s.semana)}: ${plural(s.pessoas, 'pessoa', 'pessoas')}, ${plural(s.visitas, 'visita', 'visitas')}`;
            const lado = i < 2 ? ' dce-dica-esq' : i > ultima - 2 ? ' dce-dica-dir' : '';
            return (
              <div key={s.semana} className={`dce-col${i === ultima ? ' dce-atual' : ''}${lado}`} tabIndex={0} role="img" aria-label={dica} data-dica={dica}>
                <div className="dce-trilho">
                  {s.pessoas > 0
                    ? <span className="dce-cbarra" style={{ height: `${(s.pessoas / topo) * 100}%`, ['--i' as string]: i }}>{i === ultima && <b>{s.pessoas}</b>}</span>
                    : <span className="dce-zero">0</span>}
                </div>
                <small>{diaCurto(s.semana)}</small>
              </div>
            );
          })}
        </div>
      </div>
    </figure>
  );
}

function Retencao({ area }: { area: Area }) {
  const { semanaAnterior, voltaram } = area.retencao;
  return (
    <div className="dce-tile">
      <dt>voltaram esta semana</dt>
      <dd className="dce-valor dce-valor-menor">{semanaAnterior ? <span className="dce-grifo">{voltaram} de {semanaAnterior}</span> : '—'}</dd>
      {semanaAnterior > 0 && semanaAnterior <= 24 && (
        <dd className="dce-pontos-volta" aria-hidden="true">
          {Array.from({ length: semanaAnterior }, (_, i) => <i key={i} className={i < voltaram ? 'dce-cheio' : ''} style={{ ['--i' as string]: i }} />)}
        </dd>
      )}
      {!semanaAnterior && <dd className="dce-mini">Ninguém veio na semana passada.</dd>}
    </div>
  );
}

function CartaoArea({ chave, nome, numero, area }: { chave: string; nome: string; numero: number; area: Area }) {
  const { ref, visto } = useEntrada<HTMLElement>();
  return (
    <article ref={ref} id={`area-${chave}`} className={`dce-area${visto ? ' dce-ve' : ''}`}>
      <header className="dce-area-cab">
        <span className="dce-marcador" aria-hidden="true">{numero}</span>
        <h2 className="dce-disp">{nome}</h2>
      </header>
      <div className="dce-area-miolo">
        <dl className="dce-tiles">
          <div className="dce-tile"><dt>visitas em 7 dias</dt><dd className="dce-valor">{area.visitas7}</dd></div>
          <div className="dce-tile"><dt>visitas em 30 dias</dt><dd className="dce-valor">{area.visitas30}</dd></div>
          <div className="dce-tile"><dt>pessoas em 30 dias</dt><dd className="dce-valor">{area.pessoas30}</dd></div>
          <Retencao area={area} />
        </dl>
        {area.semanas.length > 0 ? <Semanas semanas={area.semanas} /> : <p className="dce-nada dce-nada-grafico">Ainda sem semanas para mostrar.</p>}
      </div>
      {area.pessoas.length > 0 ? (
        <details className="dce-quem" open={numero === 1}>
          <summary><span>Quem usou</span> <b className="dce-conta">{area.pessoas.length}</b><i className="dce-seta" aria-hidden="true" /></summary>
          <div className="dce-rolagem">
            <table className="dce-tabela">
              <thead>
                <tr><th>Pessoa</th><th className="dce-num">Visitas (30 dias)</th><th className="dce-num">Dias de uso (30)</th><th className="dce-num">Semanas de uso (últimas 4)</th><th className="dce-num">Última visita</th></tr>
              </thead>
              <tbody>
                {area.pessoas.map((p) => (
                  <tr key={p.pessoa}>
                    <td className="dce-quem-nome">{nomeDaPessoa(p.pessoa)}{p.equipe && <em className="dce-selo">equipe</em>}</td>
                    <td className="dce-num">{p.visitas30}</td>
                    <td className="dce-num">{p.diasAtivos30}</td>
                    <td className="dce-num">
                      <span className="dce-uso4" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i < p.semanasAtivas4 ? 'dce-on' : ''} />)}</span>
                      {p.semanasAtivas4} de 4
                    </td>
                    <td className="dce-num">{quando.format(new Date(p.ultima))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : <p className="dce-nada">Nenhuma visita registrada ainda.</p>}
    </article>
  );
}

function RelatoriosDoCliente({ relatorios }: { relatorios: Relatorio[] }) {
  const { ref, visto } = useEntrada<HTMLDivElement>();
  const abertos = relatorios.filter((r) => r.aberturasCliente > 0).length;
  return (
    <section className="dce-faixa dce-amarela" id="relatorio-cliente" aria-labelledby="dce-t-cliente">
      <div className="dce-largura">
        <div className="dce-cliente-topo">
          <div>
            <p className="dce-rotulo">Relatório do cliente (link do mensal)</p>
            <h2 className="dce-disp" id="dce-t-cliente">O cliente abriu o relatório do mês?</h2>
          </div>
          {relatorios.length > 0 && (
            <div className="dce-placar">
              <span className="dce-numero">{abertos} de {relatorios.length}</span>
              <p>{relatorios.length === 1 ? 'relatório já foi aberto pelo cliente.' : 'relatórios já foram abertos pelo cliente.'}</p>
            </div>
          )}
        </div>
        <p className="dce-legenda">
          Aberturas da equipe (prévia) ficam à parte e não contam como “o cliente abriu”. Cada navegador diferente do cliente conta como um.
        </p>
        <div ref={ref} className={`dce-cartao-tabela${visto ? ' dce-ve' : ''}`}>
          {relatorios.length === 0 ? <p className="dce-nada">Nenhuma abertura registrada ainda.</p> : (
            <div className="dce-rolagem">
              <table className="dce-tabela">
                <thead>
                  <tr><th>Cliente</th><th className="dce-num">Mês</th><th>O cliente abriu?</th><th className="dce-num">Aberturas do cliente</th><th className="dce-num">Navegadores</th><th className="dce-num">Primeira</th><th className="dce-num">Última</th><th className="dce-num">Prévias da equipe</th></tr>
                </thead>
                <tbody>
                  {relatorios.map((r, i) => {
                    const { cliente, mes } = mesDe(r.relatorio);
                    return (
                      <tr key={r.relatorio}>
                        <td className="dce-quem-nome">{cliente}</td>
                        <td className="dce-num">{mes}</td>
                        <td>{r.aberturasCliente > 0
                          ? <strong className="dce-carimbo dce-sim" style={{ ['--i' as string]: Math.min(i, 12) }}><span aria-hidden="true">✓</span> Sim</strong>
                          : <span className="dce-carimbo dce-nao" style={{ ['--i' as string]: Math.min(i, 12) }}>Ainda não</span>}</td>
                        <td className="dce-num">{r.aberturasCliente}</td>
                        <td className="dce-num">{r.visitantesCliente}</td>
                        <td className="dce-num">{r.primeiraCliente ? quando.format(new Date(r.primeiraCliente)) : '—'}</td>
                        <td className="dce-num">{r.ultimaCliente ? quando.format(new Date(r.ultimaCliente)) : '—'}</td>
                        <td className="dce-num">{r.aberturasEquipe}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Pílulas presas no topo; a da seção na tela fica marcada. */
function Abas({ alvos }: { alvos: Array<{ id: string; rotulo: string; numero?: number }> }) {
  const [atual, definirAtual] = useState('');
  const trilho = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const vigia = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) definirAtual(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    alvos.forEach((a) => { const el = document.getElementById(a.id); if (el) vigia.observe(el); });
    return () => vigia.disconnect();
  }, [alvos]);
  useEffect(() => {
    const ativo = trilho.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (ativo && trilho.current) trilho.current.scrollTo({ left: ativo.offsetLeft - 16, behavior: menosMovimento() ? 'auto' : 'smooth' });
  }, [atual]);
  return (
    <nav className="dce-abas" aria-label="Áreas">
      <div className="dce-largura dce-abas-trilho" ref={trilho}>
        {alvos.map((a) => (
          <a key={a.id} href={`#${a.id}`} className={`dce-pilula${a.numero ? '' : ' dce-pilula-cliente'}`} aria-current={atual === a.id ? 'true' : undefined}>
            {a.numero && <span className="dce-pn">{a.numero}</span>}{a.rotulo}
          </a>
        ))}
      </div>
    </nav>
  );
}

function Marca() {
  return <span className="dce-marca">dácora<sup aria-hidden="true">®</sup></span>;
}

const ALVOS_ABAS = [
  ...AREAS_EQUIPE.map(([chave, nome], i) => ({ id: `area-${chave}`, rotulo: nome.replace(' (Sant’Alberti)', ''), numero: i + 1 })),
  { id: 'relatorio-cliente', rotulo: 'Relatório do cliente' },
];

export default function Estatisticas() {
  usaPaginaPrivada('Estatísticas | Dácora');
  useFontesBocaDoPovo();
  const [sessao, definirSessao] = useState<Session | null>(null);
  const [resumo, definirResumo] = useState<Resumo | null>(null);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState('');
  const token = sessao?.access_token;
  const pessoa = sessao?.user.id;
  useAnunciarVisita('estatisticas', token, resumo ? pessoa : null, '/estatisticas');

  useEffect(() => {
    try {
      const supabase = obterSupabase();
      void supabase.auth.getSession().then(({ data }) => {
        definirSessao(data.session);
        if (!data.session) definirCarregando(false);
      });
      const { data } = supabase.auth.onAuthStateChange((_evento, atual) => {
        definirSessao(atual);
        if (!atual) { definirResumo(null); definirCarregando(false); }
      });
      return () => data.subscription.unsubscribe();
    } catch {
      definirErro('O login Google ainda não está configurado.');
      definirCarregando(false);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!pessoa || !token) return;
    const abortar = new AbortController();
    definirCarregando(true);
    definirErro('');
    void fetch('/api/painel-sessao?modo=estatisticas', { headers: { Authorization: `Bearer ${token}` }, signal: abortar.signal })
      .then(async (resposta) => {
        const corpo = await resposta.json().catch(() => null);
        if (!resposta.ok || !corpo) throw new Error(corpo?.mensagem || 'Não foi possível abrir as estatísticas.');
        if (!abortar.signal.aborted) definirResumo(corpo as Resumo);
      })
      .catch((falha: Error) => { if (!abortar.signal.aborted) { definirResumo(null); definirErro(falha.message); } })
      .finally(() => { if (!abortar.signal.aborted) definirCarregando(false); });
    return () => abortar.abort();
    // O token renova sozinho; só a troca de pessoa pede nova leitura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pessoa]);

  async function entrar() {
    definirErro('');
    try {
      const { error } = await obterSupabase().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/estatisticas`, queryParams: { prompt: 'select_account' } },
      });
      if (error) throw error;
    } catch {
      definirErro('Não foi possível abrir a entrada pelo Google. Tente novamente.');
    }
  }

  const [linhasPontos, definirLinhasPontos] = useState<LinhaPontos[]>([]);
  useEffect(() => {
    if (!resumo) return;
    const porArea = new Map(resumo.areas.map((a) => [a.area, a]));
    definirLinhasPontos(AREAS_EQUIPE.map(([chave, nome]) => {
      const a = porArea.get(chave) ?? vazia(chave);
      return { chave, nome, visitas: a.visitas30, pessoas: a.pessoas30 };
    }));
  }, [resumo]);

  if (!resumo) {
    return (
      <div className="dce dce-portao-fundo">
        <main className="dce-portao">
          <Marca />
          <p className="dce-rotulo">Área da equipe</p>
          <h1 className="dce-disp">Estatísticas de <span className="dce-grifo">uso</span>.</h1>
          <p className="dce-portao-texto">Quem usa cada página, quanto e se volta. Inclui se o cliente abriu o relatório do mês.</p>
          {erro && <p className="dce-erro" role="alert">{erro}</p>}
          {carregando ? <p role="status" className="dce-portao-status">Conferindo seu acesso…</p> : (
            <button className="dce-botao" onClick={() => void entrar()}>
              {sessao ? 'Trocar conta Google' : 'Entrar com Google'} <span aria-hidden="true">↗</span>
            </button>
          )}
        </main>
      </div>
    );
  }

  const porArea = new Map(resumo.areas.map((a) => [a.area, a]));
  const total = AREAS_EQUIPE.reduce((s, [chave]) => s + (porArea.get(chave)?.visitas30 ?? 0), 0);
  const irPara = (chave: string) => document.getElementById(`area-${chave}`)?.scrollIntoView({ behavior: menosMovimento() ? 'auto' : 'smooth' });

  return (
    <div className="dce">
      <header className="dce-barra">
        <div className="dce-largura">
          <Marca />
          <span className="dce-rotulo">Área da equipe</span>
        </div>
      </header>
      <main>
        <section className="dce-heroi">
          <div className="dce-largura">
            <p className="dce-rotulo">Equipe Dácora</p>
            <h1 className="dce-disp dce-titulo">
              <span style={{ ['--i' as string]: 0 }}>Estatísticas</span> <span style={{ ['--i' as string]: 1 }}>de</span>{' '}
              <span style={{ ['--i' as string]: 2 }}><span className="dce-grifo">uso</span>.</span>
            </h1>
            <div className="dce-abre">
              <p className="dce-lede">Quem usa cada página, quanto e se volta. Inclui se o cliente abriu o relatório do mês.</p>
              <div className="dce-total">
                <span className="dce-numero">{total}</span>
                <span className="dce-numero-legenda">visitas nos últimos 30 dias, somando as áreas da equipe.</span>
                <span className="dce-atualizado">Atualizado em {quando.format(new Date(resumo.geradoEm))}.</span>
              </div>
            </div>
            {linhasPontos.length > 0 && <PontosPorArea linhas={linhasPontos} aoEscolher={irPara} />}
          </div>
        </section>

        <section className="dce-faixa dce-escura" aria-labelledby="dce-t-regras">
          <div className="dce-largura">
            <p className="dce-rotulo">Como a gente conta</p>
            <h2 className="dce-disp" id="dce-t-regras">Duas regras, e só.</h2>
            <ol className="dce-regras">
              <li><span className="dce-marcador" aria-hidden="true">1</span><p>Uma visita junta as aberturas da mesma pessoa com <em>menos de 30 minutos</em> entre elas.</p></li>
              <li><span className="dce-marcador" aria-hidden="true">2</span><p>“Voltaram esta semana” conta quem veio <em>na semana passada</em> e voltou nesta.</p></li>
            </ol>
          </div>
        </section>

        <Abas alvos={ALVOS_ABAS} />

        <div className="dce-largura dce-corpo">
          {AREAS_EQUIPE.map(([chave, nome], i) => (
            <CartaoArea key={chave} chave={chave} nome={nome} numero={i + 1} area={porArea.get(chave) ?? vazia(chave)} />
          ))}
        </div>

        <RelatoriosDoCliente relatorios={resumo.relatorios} />
      </main>
      <footer className="dce-rodape">
        <div className="dce-largura">
          <Marca />
          <p>Contador próprio da Dácora, sem rastreador de terceiros. Só a equipe vê esta página.</p>
        </div>
      </footer>
    </div>
  );
}
