/**
 * Peças da identidade "Boca do Povo" no painel de relatórios (14/12/2026).
 *
 * Prévia aprovada pelo PO em `docs/previas-boca-do-povo/painel-relatorios.html`:
 * títulos grandes em Anybody, letreiro nos números da visão geral, carimbo na
 * decisão e campo de pontos SÓ na tela de entrada. Tudo respeita "menos
 * movimento": nada se move, cada peça aparece direto no estado final.
 *
 * Nada aqui decide, grava ou lê dado: é pele. O texto e os números vêm prontos
 * de quem chama.
 */
import { useEffect, useRef, useState } from 'react';

const FONTES_ID = 'dcp-fontes-boca-do-povo';
const FONTES_URL =
  'https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,800&family=Inter+Tight:wght@400;500;600;700&family=Martian+Mono:wdth,wght@75..112,500&display=swap';

/** Carrega as fontes do painel uma vez, só nas rotas do painel. */
export function useFontesDoPainel() {
  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById(FONTES_ID)) return;
    const link = document.createElement('link');
    link.id = FONTES_ID;
    link.rel = 'stylesheet';
    link.href = FONTES_URL;
    document.head.appendChild(link);
  }, []);
}

function prefereMenosMovimento(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/**
 * Letreiro de aeroporto: os dígitos giram e param no valor certo, da direita
 * para a esquerda. Só dígitos giram; o resto do texto (h, %, R$) fica parado.
 * Leitor de tela lê o valor final, uma vez.
 */
export function Letreiro({ texto }: { texto: string }) {
  const [quadro, setQuadro] = useState(() => (prefereMenosMovimento() ? -1 : 0));

  useEffect(() => {
    if (quadro === -1) return;
    let q = 0;
    const id = window.setInterval(() => {
      q += 1;
      setQuadro(q);
      if (q > 16) window.clearInterval(id);
    }, 45);
    return () => window.clearInterval(id);
    // Gira uma vez por valor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);

  const caracteres = [...texto];
  const digitos = caracteres.filter((c) => /\d/.test(c)).length;
  let posicaoDoDigito = 0;

  return (
    <span className="dcp-letreiro" aria-label={texto}>
      {caracteres.map((c, i) => {
        if (!/\d/.test(c)) {
          return (
            <span key={i} className="dcp-letreiro__fixo" aria-hidden="true">
              {c}
            </span>
          );
        }
        const deFora = digitos - 1 - posicaoDoDigito;
        posicaoDoDigito += 1;
        const para = 14 - deFora * 3;
        const mostra = quadro === -1 || quadro >= para ? c : String((Number(c) + quadro) % 10);
        return (
          <span key={i} className="dcp-letreiro__casa" aria-hidden="true">
            {mostra}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Carimbo de decisão. `animar` só quando a decisão acabou de acontecer nesta
 * tela: quem só abre um relatório já aprovado vê o carimbo parado.
 */
export function Carimbo({ tipo, linha, animar }: { tipo: 'aprovado' | 'recusado'; linha?: string; animar?: boolean }) {
  return (
    <div className={`dcp-carimbo dcp-carimbo--${tipo}${animar ? ' dcp-carimbo--agora' : ''}`} aria-hidden="true">
      {tipo === 'aprovado' ? 'Aprovado' : 'Volta pra correção'}
      {linha && <small>{linha}</small>}
    </div>
  );
}

/**
 * Campo de pontos da tela de entrada: os pontos fogem do mouse e acendem em
 * laranja; no celular passeiam sozinhos e um toque espalha. Um canvas só,
 * pausado fora da vista e com a aba escondida; com "menos movimento" fica um
 * desenho parado.
 */
export function CampoDePontos() {
  const tela = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = tela.current;
    const caixa = cv?.parentElement;
    const cx = cv?.getContext('2d');
    if (!cv || !caixa || !cx) return;

    const ESP = 24;
    const R = 130;
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0;
    let h = 0;
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let calor = new Float32Array(0);
    let raf = 0;
    let vivo = false;
    let visto = false;
    const mouse = { x: -999, y: -999, ativo: false };

    function desenha() {
      if (!cx) return;
      cx.clearRect(0, 0, w, h);
      cx.fillStyle = 'rgba(255,248,238,.22)';
      cx.beginPath();
      for (let i = 0; i < px.length; i++) {
        if (calor[i] > 0.08) continue;
        cx.moveTo(px[i] + 1.6, py[i]);
        cx.arc(px[i], py[i], 1.6, 0, 6.2832);
      }
      cx.fill();
      cx.fillStyle = '#FF5A1F';
      cx.beginPath();
      for (let i = 0; i < px.length; i++) {
        const q = calor[i];
        if (q <= 0.08) continue;
        const r = 1.6 + q * 2.8;
        cx.moveTo(px[i] + r, py[i]);
        cx.arc(px[i], py[i], r, 0, 6.2832);
      }
      cx.fill();
    }

    function monta() {
      if (!cv || !caixa || !cx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = caixa.clientWidth;
      h = caixa.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / ESP) + 1;
      const rows = Math.ceil(h / ESP) + 1;
      const n = cols * rows;
      px = new Float32Array(n);
      py = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      calor = new Float32Array(n);
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ox[k] = px[k] = c * ESP + (r % 2 ? ESP / 2 : 0);
          oy[k] = py[k] = r * ESP;
          k++;
        }
      }
      desenha();
    }

    function quadro(t: number) {
      if (!mouse.ativo) {
        const s = t / 1000;
        mouse.x = w * (0.5 + 0.38 * Math.sin(s * 0.45));
        mouse.y = h * (0.5 + 0.32 * Math.sin(s * 0.71 + 1));
      }
      for (let i = 0; i < px.length; i++) {
        const dx = px[i] - mouse.x;
        const dy = py[i] - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 2.2;
          vx[i] += (dx / d) * f;
          vy[i] += (dy / d) * f;
          calor[i] = Math.min(1, calor[i] + 0.12);
        }
        vx[i] += (ox[i] - px[i]) * 0.06;
        vy[i] += (oy[i] - py[i]) * 0.06;
        vx[i] *= 0.82;
        vy[i] *= 0.82;
        px[i] += vx[i];
        py[i] += vy[i];
        calor[i] *= 0.965;
      }
      desenha();
      raf = requestAnimationFrame(quadro);
    }

    function liga() {
      if (vivo || calmo.matches || !visto || document.hidden) return;
      vivo = true;
      raf = requestAnimationFrame(quadro);
    }
    function desliga() {
      vivo = false;
      cancelAnimationFrame(raf);
    }

    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const b = caixa.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
      mouse.ativo = true;
    };
    const aoSair = () => {
      mouse.ativo = false;
    };
    const aoTocar = (e: PointerEvent) => {
      const b = caixa.getBoundingClientRect();
      const x = e.clientX - b.left;
      const y = e.clientY - b.top;
      const alcance = R * 1.6;
      for (let i = 0; i < px.length; i++) {
        const dx = px[i] - x;
        const dy = py[i] - y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < alcance) {
          const f = 9 * (1 - d / alcance);
          vx[i] += (dx / d) * f;
          vy[i] += (dy / d) * f;
          calor[i] = 1;
        }
      }
    };
    const aoMudarAba = () => (document.hidden ? desliga() : liga());
    const aoMudarCalma = () => {
      if (calmo.matches) {
        desliga();
        desenha();
      } else liga();
    };

    caixa.addEventListener('pointermove', aoMover);
    caixa.addEventListener('pointerleave', aoSair);
    caixa.addEventListener('pointerdown', aoTocar);
    document.addEventListener('visibilitychange', aoMudarAba);
    calmo.addEventListener('change', aoMudarCalma);
    const vista = new IntersectionObserver((es) => {
      visto = es[0]?.isIntersecting ?? false;
      if (visto) liga();
      else desliga();
    });
    vista.observe(caixa);
    const tamanho = new ResizeObserver(() => {
      if (caixa.clientWidth && caixa.clientHeight) monta();
    });
    tamanho.observe(caixa);

    return () => {
      desliga();
      vista.disconnect();
      tamanho.disconnect();
      caixa.removeEventListener('pointermove', aoMover);
      caixa.removeEventListener('pointerleave', aoSair);
      caixa.removeEventListener('pointerdown', aoTocar);
      document.removeEventListener('visibilitychange', aoMudarAba);
      calmo.removeEventListener('change', aoMudarCalma);
    };
  }, []);

  return <canvas ref={tela} className="dcp-campo" aria-hidden="true" />;
}
