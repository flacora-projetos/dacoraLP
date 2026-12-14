/**
 * Efeitos da página inicial — identidade Boca do Povo, nível manifesto
 * (aprovada pelo PO em 14/12/2026). Tudo roda só no navegador, chamado de um
 * useEffect da Home: a página pré-renderizada (a que buscadores e IAs leem)
 * tem todo o texto e nada escondido.
 *
 * Um espetáculo (balões-lead que caem nas letras do título) e três marcantes
 * (virada dos gargalos, número das etapas, 150+). Cada função devolve a sua
 * limpeza; o canvas para fora da tela e com a aba oculta; sob "reduzir
 * movimento" a pilha de balões aparece parada e nada anima.
 */

type Limpeza = () => void;

const menosMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Espetáculo: cada balão é um lead                                    */
/* ------------------------------------------------------------------ */

type Tipo = { f: string; p: number; certo?: boolean };
type Bola = { x: number; y: number; vx: number; vy: number; r: number; t: Tipo; a: number; va: number; dots: boolean };
type Ret = { x1: number; x2: number; y1: number; y2: number };

const COR = { cr: '#FFF8EE', tx: '#1A1A1A', lar: '#FF5A1F', ama: '#FFB020', mar: '#13294B', br: '#FFFFFF' };
const TIPOS: Tipo[] = [
  { f: COR.lar, p: .16, certo: true },
  { f: COR.ama, p: .16 },
  { f: COR.mar, p: .22 },
  { f: COR.br, p: .46 },
];
const G = 1500;

export function iniciarBaloes(heroi: HTMLElement, cv: HTMLCanvasElement, cta: HTMLElement | null, deNovo: HTMLElement | null): Limpeza {
  const ctx = cv.getContext('2d');
  if (!ctx) return () => {};
  const reduz = menosMovimento();
  let W = 0, H = 0, bolas: Bola[] = [], obst: Ret[] = [], fila = 0, ultimoNasc = 0, quieto = 0;
  let pega: Bola | null = null, rodando = false, visivel = true, antes = 0, raf = 0, vivo = true;
  const ptr = { x: -999, y: -999, vx: 0, vy: 0, dentro: false, rato: false, t: 0, x0: 0, y0: 0, t0: 0 };
  const timers: number[] = [];

  const sorteia = () => { const r = Math.random(); let a = 0; for (const t of TIPOS) { a += t.p; if (r < a) return t; } return TIPOS[3]; };

  const lerObstaculos = () => {
    const base = cv.getBoundingClientRect();
    const linhas = new Map<number, Ret>();
    heroi.querySelectorAll('h1 .w').forEach((w) => {
      const r = w.getBoundingClientRect();
      const k = Math.round((r.top - base.top) / 8);
      const l = linhas.get(k) || { x1: 1e9, x2: -1e9, y1: 1e9, y2: -1e9 };
      l.x1 = Math.min(l.x1, r.left - base.left); l.x2 = Math.max(l.x2, r.right - base.left);
      l.y1 = Math.min(l.y1, r.top - base.top + r.height * .16); l.y2 = Math.max(l.y2, r.bottom - base.top - r.height * .1);
      linhas.set(k, l);
    });
    obst = [...linhas.values()];
    heroi.querySelectorAll('.rot, .txt, .cta').forEach((el) => {
      const r = el.getBoundingClientRect();
      obst.push({ x1: r.left - base.left, x2: r.right - base.left, y1: r.top - base.top, y2: r.bottom - base.top });
    });
    // no celular o texto ocupa a largura toda: do fim do título para baixo vira um bloco só
    const t = heroi.querySelector('h1')?.getBoundingClientRect();
    if (t && base.width < 700) obst.push({ x1: 0, x2: base.width, y1: t.bottom - base.top - t.height * .08, y2: base.height + 200 });
  };
  const medir = () => {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W0 = W, H0 = H;
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (W0 && H0) bolas.forEach((b) => { b.x *= W / W0; b.y *= H / H0; });
    lerObstaculos();
  };
  const raioBase = () => Math.max(14, Math.min(36, W * .028));
  const quantas = () => { const r = raioBase(); return Math.max(12, Math.min(46, Math.round(W * H * (W < 700 ? .045 : .12) / (Math.PI * r * r)))); };
  const nova = (): Bola => {
    const r = raioBase() * (.65 + Math.random() * .7);
    return { x: r + Math.random() * (W - 2 * r), y: -r - Math.random() * 40, vx: (Math.random() - .5) * 140, vy: 60, r, t: sorteia(), a: Math.random() - .5, va: 0, dots: Math.random() < .45 };
  };
  const encher = () => { bolas = []; fila = quantas(); ultimoNasc = 0; };

  const bateRet = (b: Bola, o: Ret) => {
    const cx = Math.max(o.x1, Math.min(b.x, o.x2)), cy = Math.max(o.y1, Math.min(b.y, o.y2));
    const dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= b.r * b.r) return;
    let nx: number, ny: number, sob: number;
    if (d2 === 0) { // centro dentro: sai pelo lado mais perto
      const op = ([[b.y - o.y1, 0, -1], [o.y2 - b.y, 0, 1], [b.x - o.x1, -1, 0], [o.x2 - b.x, 1, 0]] as const).slice().sort((p, q) => p[0] - q[0])[0];
      nx = op[1]; ny = op[2]; sob = op[0] + b.r;
    } else { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; sob = b.r - d; }
    b.x += nx * sob; b.y += ny * sob;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= 1.3 * vn * nx; b.vy -= 1.3 * vn * ny; b.vx *= .985; }
  };
  const passo = (dt: number) => {
    for (const b of bolas) {
      if (b === pega) { b.vx = (ptr.x - b.x) * 14; b.vy = (ptr.y - b.y) * 14; }
      else {
        b.vy += G * dt;
        if (ptr.dentro && ptr.rato && !pega) {
          const dx = b.x - ptr.x, dy = b.y - ptr.y, d2 = dx * dx + dy * dy, R = 100 + b.r;
          if (d2 < R * R && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / R) * 2800 * dt; b.vx += dx / d * f; b.vy += dy / d * f; }
        }
        b.vx *= .999; b.vy *= .999;
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
    }
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < bolas.length; i++) {
        const a = bolas[i];
        for (let j = i + 1; j < bolas.length; j++) {
          const b = bolas[j];
          const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, sob = min - d;
          const ma = a === pega ? 0 : a.r * a.r, mb = b === pega ? 0 : b.r * b.r, mt = ma + mb || 1;
          a.x -= nx * sob * ma / mt; a.y -= ny * sob * ma / mt;
          b.x += nx * sob * mb / mt; b.y += ny * sob * mb / mt;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) { const imp = -1.3 * rv / mt; a.vx -= imp * mb * nx; a.vy -= imp * mb * ny; b.vx += imp * ma * nx; b.vy += imp * ma * ny; }
        }
      }
      for (const b of bolas) {
        if (b !== pega) for (const o of obst) bateRet(b, o);
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .4; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .4; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * .28; b.vx *= .985; }
      }
    }
    for (const b of bolas) { b.va = b.va * .9 + b.vx / b.r * .1; b.a += b.va * dt; }
  };

  const desenha = () => {
    ctx.clearRect(0, 0, W, H);
    for (const b of bolas) {
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(b.a);
      const r = b.r;
      ctx.fillStyle = 'rgba(19,41,75,.9)';
      ctx.beginPath(); ctx.arc(0, r * .16, r, 0, 6.2832); ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r, -2.15, 2.21);
      ctx.lineTo(-r * 1.02, r * 1.02);
      ctx.closePath();
      ctx.fillStyle = b.t.f; ctx.fill();
      ctx.lineWidth = Math.max(1.8, r * .085); ctx.strokeStyle = COR.tx; ctx.lineJoin = 'round'; ctx.stroke();
      if (b.dots || b.t.certo) {
        ctx.fillStyle = b.t.f === COR.mar ? COR.cr : COR.tx;
        const s = r * .3, rr = Math.max(1.6, r * .1);
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(k * s, 0, rr, 0, 6.2832); ctx.fill(); }
      }
      ctx.restore();
    }
  };

  const quadro = (agora: number) => {
    raf = 0;
    if (!vivo) return;
    const dt = Math.min(1 / 30, (agora - (antes || agora)) / 1000) || 1 / 60;
    antes = agora;
    if (fila > 0 && agora - ultimoNasc > 85) { bolas.push(nova()); fila--; ultimoNasc = agora; }
    passo(dt / 2); passo(dt / 2);
    desenha();
    let ener = 0;
    for (const b of bolas) ener += b.vx * b.vx + b.vy * b.vy;
    quieto = (ener / (bolas.length || 1) < 60 && fila === 0 && !pega && !(ptr.dentro && ptr.rato)) ? quieto + 1 : 0;
    if (quieto > 90 || !visivel) { rodando = false; antes = 0; return; }
    raf = requestAnimationFrame(quadro);
  };
  const liga = () => { if (reduz || rodando || !visivel || !vivo) return; rodando = true; quieto = 0; antes = 0; raf = requestAnimationFrame(quadro); };

  const parado = () => {
    bolas = [];
    const n = quantas();
    for (let i = 0; i < n; i++) { const b = nova(); b.y = Math.random() * H * .4; bolas.push(b); }
    for (let i = 0; i < 900; i++) passo(1 / 60);
    bolas.forEach((b) => { b.vx = 0; b.vy = 0; });
    desenha();
  };

  const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const acha = (p: { x: number; y: number }) => {
    for (let i = bolas.length - 1; i >= 0; i--) {
      const b = bolas[i], dx = b.x - p.x, dy = b.y - p.y;
      if (dx * dx + dy * dy < (b.r + 8) * (b.r + 8)) return b;
    }
    return null;
  };
  const espalha = (p: { x: number; y: number }) => {
    for (const b of bolas) {
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < 200) { const f = (1 - d / 200) * 1000; b.vx += dx / d * f; b.vy += dy / d * f - 260; }
    }
    liga();
  };
  const ehControle = (e: Event) => !!(e.target as Element | null)?.closest?.('a, button');

  const aoDescer = (e: PointerEvent) => {
    if (ehControle(e)) return;
    const p = pos(e), agora = performance.now();
    Object.assign(ptr, { x: p.x, y: p.y, x0: p.x, y0: p.y, vx: 0, vy: 0, t: agora, t0: agora, dentro: true, rato: e.pointerType === 'mouse' });
    if (e.pointerType === 'mouse') {
      pega = acha(p);
      if (pega) {
        e.preventDefault(); heroi.setPointerCapture(e.pointerId); heroi.style.cursor = 'grabbing';
        bolas.splice(bolas.indexOf(pega), 1); bolas.push(pega); liga();
      } else espalha(p);
    }
  };
  const aoMover = (e: PointerEvent) => {
    const p = pos(e), agora = performance.now(), dt = Math.max(8, agora - ptr.t);
    ptr.vx = (p.x - ptr.x) / dt * 1000; ptr.vy = (p.y - ptr.y) / dt * 1000;
    ptr.x = p.x; ptr.y = p.y; ptr.t = agora; ptr.dentro = true; ptr.rato = e.pointerType === 'mouse';
    if (ptr.rato) { heroi.style.cursor = pega ? 'grabbing' : (acha(p) ? 'grab' : ''); liga(); }
  };
  const aoSubir = (e: PointerEvent) => {
    if (pega) {
      const lim = 2400;
      pega.vx = Math.max(-lim, Math.min(lim, ptr.vx)); pega.vy = Math.max(-lim, Math.min(lim, ptr.vy));
      pega = null; heroi.style.cursor = '';
    } else if (e.pointerType !== 'mouse' && !ehControle(e)) {
      // no toque: um toque rápido espalha; arrastar o dedo continua rolando a página
      const p = pos(e);
      if (performance.now() - ptr.t0 < 350 && Math.hypot(p.x - ptr.x0, p.y - ptr.y0) < 12) espalha(p);
      ptr.dentro = false;
    }
  };
  const aoCancelar = () => { pega = null; ptr.dentro = false; heroi.style.cursor = ''; };
  const aoSair = () => { if (!pega) ptr.dentro = false; };
  const aoDeNovo = () => {
    if (reduz) { parado(); return; }
    for (const b of bolas) { b.vy = -1100 - Math.random() * 600; b.vx = (Math.random() - .5) * 800; }
    liga();
    timers.push(window.setTimeout(() => { encher(); liga(); }, 650));
  };
  // o botão chama o cliente certo: só os balões laranja pulam
  const aoBotao = () => {
    for (const b of bolas) if (b.t.certo) { b.vy = -950 - Math.random() * 300; b.vx += (Math.random() - .5) * 220; }
    liga();
  };
  const aoVisibilidade = () => { visivel = !document.hidden; if (visivel) liga(); };

  deNovo?.addEventListener('click', aoDeNovo);
  if (!reduz) {
    heroi.addEventListener('pointerdown', aoDescer);
    heroi.addEventListener('pointermove', aoMover);
    heroi.addEventListener('pointerup', aoSubir);
    heroi.addEventListener('pointercancel', aoCancelar);
    heroi.addEventListener('pointerleave', aoSair);
    cta?.addEventListener('pointerenter', aoBotao);
    document.addEventListener('visibilitychange', aoVisibilidade);
  }
  const obsHeroi = new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) liga(); });
  obsHeroi.observe(heroi);

  let tRes = 0;
  const remedir = () => { if (!W || !vivo) return; medir(); if (reduz) parado(); else { desenha(); liga(); } };
  const obsTam = new ResizeObserver(() => { window.clearTimeout(tRes); tRes = window.setTimeout(remedir, 120); });
  obsTam.observe(cv);

  medir();
  if (reduz) parado();
  else { encher(); liga(); timers.push(window.setTimeout(remedir, 1100)); } // depois que o título termina de subir
  document.fonts?.ready.then(remedir);

  return () => {
    vivo = false;
    cancelAnimationFrame(raf);
    timers.forEach((t) => window.clearTimeout(t));
    window.clearTimeout(tRes);
    obsHeroi.disconnect(); obsTam.disconnect();
    deNovo?.removeEventListener('click', aoDeNovo);
    heroi.removeEventListener('pointerdown', aoDescer);
    heroi.removeEventListener('pointermove', aoMover);
    heroi.removeEventListener('pointerup', aoSubir);
    heroi.removeEventListener('pointercancel', aoCancelar);
    heroi.removeEventListener('pointerleave', aoSair);
    cta?.removeEventListener('pointerenter', aoBotao);
    document.removeEventListener('visibilitychange', aoVisibilidade);
  };
}

/* ------------------------------------------------------------------ */
/* Marcantes                                                           */
/* ------------------------------------------------------------------ */

/** Grifo amarelo que se desenha quando a frase chega na tela (o texto já está visível). */
export function iniciarGrifos(raiz: HTMLElement): Limpeza {
  const grifos = raiz.querySelectorAll('.grifo');
  if (menosMovimento()) { grifos.forEach((g) => g.classList.add('on')); return () => {}; }
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('on'); obs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  grifos.forEach((g) => obs.observe(g));
  return () => obs.disconnect();
}

/** Virada do diagnóstico: a rolagem acende um gargalo por vez. Nada fica escondido. */
export function iniciarVirada(secao: HTMLElement): Limpeza {
  if (menosMovimento()) return () => {};
  const itens = [...secao.querySelectorAll<HTMLElement>('.garg li')];
  const marca = (i: number) => itens.forEach((li, k) => li.classList.toggle('at', k === i));
  let visivel = false, raf = 0;
  const ler = () => {
    raf = 0;
    if (window.innerWidth < 981) return;
    const r = secao.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const p = Math.max(0, Math.min(1, -r.top / (total || 1)));
    marca(Math.min(2, Math.floor(p * 3.2)));
  };
  const aoRolar = () => { if (visivel && !raf) raf = requestAnimationFrame(ler); };
  const obs = new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) ler(); });
  obs.observe(secao);
  // no celular a seção não fica presa: cada gargalo acende ao chegar no meio da tela
  const obsItem = new IntersectionObserver((es) => es.forEach((e) => {
    if (window.innerWidth < 981 && e.isIntersecting) marca(itens.indexOf(e.target as HTMLElement));
  }), { rootMargin: '-45% 0px -45% 0px' });
  itens.forEach((li) => obsItem.observe(li));
  window.addEventListener('scroll', aoRolar, { passive: true });
  return () => { obs.disconnect(); obsItem.disconnect(); window.removeEventListener('scroll', aoRolar); cancelAnimationFrame(raf); };
}

/** Etapas: o número grande e a barra seguem a etapa que está no meio da tela. */
export function iniciarEtapas(raiz: HTMLElement, num: HTMLElement, barra: HTMLElement): Limpeza {
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const n = (e.target as HTMLElement).dataset.n || '01';
    num.textContent = n;
    barra.style.width = `${(parseInt(n, 10) / 3) * 100}%`;
  }), { rootMargin: '-45% 0px -45% 0px' });
  raiz.querySelectorAll('.passo').forEach((p) => obs.observe(p));
  return () => obs.disconnect();
}

/** O número real conta do 90 até o valor (o valor final já está no HTML). */
export function iniciarContagem(el: HTMLElement, alvo: number): Limpeza {
  if (menosMovimento()) return () => {};
  let raf = 0;
  const obs = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return;
    obs.disconnect();
    const t0 = performance.now(), dur = 1300, de = Math.round(alvo * .6);
    const passo = (agora: number) => {
      const p = Math.min(1, (agora - t0) / dur);
      el.textContent = String(Math.round(de + (alvo - de) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  }, { threshold: .5 });
  obs.observe(el);
  return () => { obs.disconnect(); cancelAnimationFrame(raf); el.textContent = String(alvo); };
}
