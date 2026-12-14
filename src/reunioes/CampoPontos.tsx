import { useEffect, useRef } from 'react';

// Momento espetáculo das Reuniões (identidade Boca do Povo, nível manifesto, 14/12/2026):
// um campo de pontos atrás do topo; perto do cursor os pontos crescem, esquentam de cor e
// se afastam. Sem mouse (celular), um cursor imaginário passeia devagar. Um canvas por tela,
// densidade de pixel até 2, pausa fora da vista e com a aba escondida, e quadro parado
// para quem pede menos movimento. Decorativo: aria-hidden e sem receber cliques.
const CORES = {
  claro: { base: [226, 207, 175], quente: [255, 90, 31] },
  escuro: { base: [47, 70, 112], quente: [255, 176, 32] },
} as const;

export default function CampoPontos({ tom }: { tom: keyof typeof CORES }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const sec = cv?.parentElement;
    const cx = cv?.getContext?.('2d');
    if (!cv || !sec || !cx || typeof ResizeObserver === 'undefined') return;
    const cor = CORES[tom];
    const PASSO = 24;
    const RAIO = 150;
    const calmo = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let w = 0;
    let h = 0;
    let pts = new Float32Array(0);
    let n = 0;
    let mx = -999;
    let my = -999;
    let real = false;
    let rodando = false;
    let visivel = true;
    let id = 0;
    let t = 0;
    function medir() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = sec!.clientWidth;
      h = sec!.clientHeight;
      cv!.width = w * dpr;
      cv!.height = h * dpr;
      cx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / PASSO) + 1;
      const lins = Math.ceil(h / PASSO) + 1;
      n = cols * lins;
      pts = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        pts[i * 2] = (i % cols) * PASSO + PASSO / 2;
        pts[i * 2 + 1] = Math.floor(i / cols) * PASSO + PASSO / 2;
      }
    }
    function quadro() {
      t += 1;
      if (!real) {
        mx = w * (0.5 + 0.38 * Math.sin(t / 260));
        my = h * (0.5 + 0.32 * Math.sin(t / 170 + 1));
      }
      cx!.clearRect(0, 0, w, h);
      const [b0, b1, b2] = cor.base;
      const [q0, q1, q2] = cor.quente;
      for (let i = 0; i < n; i++) {
        const x = pts[i * 2];
        const y = pts[i * 2 + 1];
        const dx = x - mx;
        const dy = y - my;
        const d = Math.sqrt(dx * dx + dy * dy);
        const k = d < RAIO ? 1 - d / RAIO : 0;
        const e = k * k;
        const fuga = (e * 14) / (d || 1);
        cx!.fillStyle = `rgb(${(b0 + (q0 - b0) * e) | 0},${(b1 + (q1 - b1) * e) | 0},${(b2 + (q2 - b2) * e) | 0})`;
        cx!.beginPath();
        cx!.arc(x + dx * fuga, y + dy * fuga, 1.3 + e * 4.2, 0, 6.2832);
        cx!.fill();
      }
      if (rodando) id = requestAnimationFrame(quadro);
    }
    function ligar() {
      const deve = visivel && !document.hidden && !calmo();
      if (deve && !rodando) {
        rodando = true;
        id = requestAnimationFrame(quadro);
      } else if (!deve && rodando) {
        rodando = false;
        cancelAnimationFrame(id);
      }
    }
    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const b = cv.getBoundingClientRect();
      mx = e.clientX - b.left;
      my = e.clientY - b.top;
      real = true;
    };
    const sair = () => {
      real = false;
    };
    const redim = new ResizeObserver(() => {
      medir();
      if (!rodando) quadro();
    });
    const obs =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([en]) => {
            visivel = en.isIntersecting;
            ligar();
          });
    sec.addEventListener('pointermove', mover);
    sec.addEventListener('pointerleave', sair);
    document.addEventListener('visibilitychange', ligar);
    medir();
    quadro();
    redim.observe(sec);
    obs?.observe(cv);
    ligar();
    return () => {
      rodando = false;
      cancelAnimationFrame(id);
      redim.disconnect();
      obs?.disconnect();
      sec.removeEventListener('pointermove', mover);
      sec.removeEventListener('pointerleave', sair);
      document.removeEventListener('visibilitychange', ligar);
    };
  }, [tom]);
  return <canvas ref={ref} className="dcr-campo" aria-hidden="true" />;
}
