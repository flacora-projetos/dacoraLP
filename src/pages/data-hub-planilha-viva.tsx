import { useEffect, useRef } from 'react';

/**
 * Planilha viva do topo do Data Hub (identidade Boca do Povo, nível manifesto,
 * GO do PO em 14/12/2026). É só decoração: não lê nem mostra dado real.
 *
 * Regras da maestro para canvas: densidade de pixel no máximo 2, pausa fora da
 * tela e com a aba escondida, nada alocado por quadro, e quadro parado quando
 * o sistema pede menos movimento. No toque, uma onda passa sozinha.
 */
const CEL = 34;
const TOPO = 26;
const ESQ = 34;
const COR = { acc: [255, 90, 31], hl: [255, 176, 32], claro: [255, 241, 218], sf: '#FFF8EE', ln: '#F1E4CF', t2: '#4F4B45', nv: '#13294B' };

function mistura(a: number[], b: number[], t: number) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

function letraColuna(c: number) {
  return c < 26 ? String.fromCharCode(65 + c) : String.fromCharCode(64 + Math.floor(c / 26)) + String.fromCharCode(65 + (c % 26));
}

export function PlanilhaViva() {
  const caixaRef = useRef<HTMLDivElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const caixa = caixaRef.current;
    const tela = telaRef.current;
    const cx = tela?.getContext('2d');
    if (!caixa || !tela || !cx) return;

    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let largura = 0, altura = 0, cols = 0, linhas = 0;
    let energia = new Float32Array(0);
    let ponteiro: { x: number; y: number } | null = null;
    let ultimoMovimento = 0;
    let visivel = true;
    let rodando = false;
    let quadroId = 0;
    const inicio = performance.now();

    function desenha() {
      if (!cx) return;
      cx.clearRect(0, 0, largura, altura);
      cx.fillStyle = COR.sf;
      cx.fillRect(0, 0, largura, TOPO);
      cx.fillRect(0, 0, ESQ, altura);
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.font = '500 11px "Inter Tight", system-ui, sans-serif';
      cx.fillStyle = COR.t2;
      for (let c = 0; c < cols; c++) cx.fillText(letraColuna(c), ESQ + c * CEL + CEL / 2, TOPO / 2);
      for (let r = 0; r < linhas; r++) cx.fillText(String(r + 1), ESQ / 2, TOPO + r * CEL + CEL / 2);
      cx.lineWidth = 1;
      cx.strokeStyle = COR.ln;
      for (let r = 0; r < linhas; r++) {
        for (let c = 0; c < cols; c++) {
          const e = energia[r * cols + c];
          const x = ESQ + c * CEL;
          const y = TOPO + r * CEL;
          cx.strokeRect(x + 0.5, y + 0.5, CEL, CEL);
          if (e <= 0.04) continue;
          const folga = 3 + (1 - e) * 8;
          const lado = CEL - folga * 2;
          cx.fillStyle = e > 0.6 ? mistura(COR.hl, COR.acc, (e - 0.6) / 0.4) : mistura(COR.claro, COR.hl, e / 0.6);
          cx.beginPath();
          if (typeof cx.roundRect === 'function') cx.roundRect(x + folga, y + folga, lado, lado, 5);
          else cx.rect(x + folga, y + folga, lado, lado);
          cx.fill();
          if (e > 0.75) {
            cx.fillStyle = COR.nv;
            cx.font = '600 11px "Inter Tight", system-ui, sans-serif';
            cx.fillText(String(((r * 7 + c * 13) % 90) + 10), x + CEL / 2, y + CEL / 2);
            cx.font = '500 11px "Inter Tight", system-ui, sans-serif';
          }
        }
      }
    }

    function mede() {
      if (!tela || !cx) return;
      const caixaTela = tela.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      largura = caixaTela.width;
      altura = caixaTela.height;
      tela.width = Math.round(largura * dpr);
      tela.height = Math.round(altura * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.floor((largura - ESQ) / CEL));
      linhas = Math.max(1, Math.floor((altura - TOPO) / CEL));
      energia = new Float32Array(cols * linhas);
      if (reduz) {
        for (let r = 0; r < linhas; r++) for (let c = 0; c < cols; c++) {
          const d = Math.abs((c - r) - (cols - linhas) / 2);
          energia[r * cols + c] = d < 1.5 ? 0.9 : d < 3 ? 0.4 : 0;
        }
      }
      desenha();
    }

    function quadro(agora: number) {
      if (!rodando) return;
      for (let i = 0; i < energia.length; i++) energia[i] *= 0.93;
      if (ponteiro) {
        const pc = (ponteiro.x - ESQ) / CEL;
        const pr = (ponteiro.y - TOPO) / CEL;
        for (let r = Math.max(0, Math.floor(pr - 3)); r < Math.min(linhas, pr + 3); r++) {
          for (let c = Math.max(0, Math.floor(pc - 3)); c < Math.min(cols, pc + 3); c++) {
            const d = Math.hypot(c + 0.5 - pc, r + 0.5 - pr);
            if (d < 2.6) { const i = r * cols + c; energia[i] = Math.min(1, energia[i] + (1 - d / 2.6) * 0.32); }
          }
        }
      }
      if (!ponteiro || agora - ultimoMovimento > 2200) {
        const f = (agora - inicio) / 1000;
        for (let r = 0; r < linhas; r++) {
          const c = Math.floor(((f * 3 + r * 0.8) % (cols + 8)) - 4);
          if (c >= 0 && c < cols) { const i = r * cols + c; energia[i] = Math.min(1, energia[i] + 0.22); }
        }
      }
      desenha();
      quadroId = requestAnimationFrame(quadro);
    }

    function liga() {
      if (reduz || rodando || !visivel || document.hidden) return;
      rodando = true;
      quadroId = requestAnimationFrame(quadro);
    }
    function desliga() { rodando = false; cancelAnimationFrame(quadroId); }

    function aoMover(evento: PointerEvent) {
      if (!tela) return;
      const r = tela.getBoundingClientRect();
      ponteiro = { x: evento.clientX - r.left, y: evento.clientY - r.top };
      ultimoMovimento = performance.now();
    }
    function aoSair() { ponteiro = null; }
    function aoMudarAba() { if (document.hidden) desliga(); else liga(); }

    const observaTamanho = new ResizeObserver(mede);
    observaTamanho.observe(tela);
    const observaTela = new IntersectionObserver((itens) => { visivel = itens[0]?.isIntersecting ?? true; if (visivel) liga(); else desliga(); });
    observaTela.observe(caixa);
    caixa.addEventListener('pointermove', aoMover);
    caixa.addEventListener('pointerdown', aoMover);
    caixa.addEventListener('pointerleave', aoSair);
    document.addEventListener('visibilitychange', aoMudarAba);
    void document.fonts?.ready.then(desenha);
    mede();
    liga();

    return () => {
      desliga();
      observaTamanho.disconnect();
      observaTela.disconnect();
      caixa.removeEventListener('pointermove', aoMover);
      caixa.removeEventListener('pointerdown', aoMover);
      caixa.removeEventListener('pointerleave', aoSair);
      document.removeEventListener('visibilitychange', aoMudarAba);
    };
  }, []);

  return (
    <div className="dch-viva" ref={caixaRef} aria-hidden="true">
      <canvas ref={telaRef} />
      <span className="dch-viva__legenda">
        <span className="dch-viva__mouse">passe o cursor: </span>
        <span className="dch-viva__toque">toque e arraste: </span>
        cada célula é um dado chegando
      </span>
    </div>
  );
}
