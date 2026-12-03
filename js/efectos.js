/* Efectos visuales: banner con agua interactiva y anillos de progreso animados */
'use strict';

const Efectos = (() => {
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Anillo de progreso ---------- */
  // SVG de un anillo; el porcentaje se anima desde el último valor mostrado (ver animarAnillos)
  function anillo(pct, { tam = 150, grosor = 14, id = 'anillo', etiqueta = '', sub = '', claro = false } = {}) {
    const r = (tam - grosor) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, Math.round(pct)));
    const listo = p >= 100;
    return `<div class="anillo ${claro ? 'claro' : ''} ${listo ? 'listo' : ''}" style="width:${tam}px;height:${tam}px" role="img" aria-label="${p}% ${U.esc(etiqueta)}">
      <svg viewBox="0 0 ${tam} ${tam}" width="${tam}" height="${tam}" aria-hidden="true">
        <defs><linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${listo ? '#1F9D55' : (claro ? '#FFFFFF' : '#5B8DEF')}"/><stop offset="100%" stop-color="${listo ? '#008a17' : (claro ? '#BFE9FF' : '#2E5BBA')}"/></linearGradient></defs>
        <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="pista" stroke-width="${grosor}"/>
        <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="valor" stroke="url(#g-${id})" stroke-width="${grosor}" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${c.toFixed(2)}" data-anillo="${id}" data-c="${c.toFixed(2)}" data-p="${p}" transform="rotate(-90 ${tam / 2} ${tam / 2})"/>
      </svg>
      <div class="centro"><b data-anillo-num="${id}">${p}%</b>${etiqueta ? `<span>${U.esc(etiqueta)}</span>` : ''}${sub ? `<small>${U.esc(sub)}</small>` : ''}</div>
    </div>`;
  }
  const previos = {};
  function animarAnillos() {
    document.querySelectorAll('[data-anillo]').forEach(el => {
      const id = el.dataset.anillo, c = +el.dataset.c, p = +el.dataset.p;
      const desde = previos[id] ?? 0; previos[id] = p;
      const num = document.querySelector(`[data-anillo-num="${id}"]`);
      el.style.transition = 'none';
      el.setAttribute('stroke-dashoffset', (c * (1 - desde / 100)).toFixed(2));
      if (reducido() || desde === p) { el.setAttribute('stroke-dashoffset', (c * (1 - p / 100)).toFixed(2)); return; }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.transition = 'stroke-dashoffset 900ms cubic-bezier(.22,.8,.3,1)';
        el.setAttribute('stroke-dashoffset', (c * (1 - p / 100)).toFixed(2));
      }));
      if (num) { const t0 = performance.now(); const paso = now => { const k = Math.min(1, (now - t0) / 900); const e = 1 - Math.pow(1 - k, 3); num.textContent = Math.round(desde + (p - desde) * e) + '%'; if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
    });
  }

  /* ---------- Agua interactiva (simulación de ondas en 2D) ---------- */
  let actual = null;
  function montarAgua() {
    const cv = document.querySelector('canvas.agua');
    if (!cv) { if (actual) actual.parar(); actual = null; return; }
    if (actual && actual.cv === cv) return;
    if (actual) actual.parar();
    actual = crearAgua(cv);
  }
  function crearAgua(cv) {
    const ESC = 4;                       // 1 celda = 4 px: suave y ligero
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, a, b, img, base, vivo = true, raf = 0, ultimaGota = 0;
    const c1 = [31, 63, 133], c2 = [46, 91, 186], c3 = [21, 140, 170]; // azul profundo → azul → turquesa
    function tam() {
      const r = cv.getBoundingClientRect();
      const nW = Math.max(20, Math.ceil(r.width / ESC)), nH = Math.max(10, Math.ceil(r.height / ESC));
      if (nW === W && nH === H) return;
      W = nW; H = nH; cv.width = W; cv.height = H;
      a = new Float32Array(W * H); b = new Float32Array(W * H); img = ctx.createImageData(W, H);
      base = new Uint8ClampedArray(W * H * 3);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const t = x / W, s = y / H; const i = (y * W + x) * 3;
        for (let k = 0; k < 3; k++) {
          const ab = t < .55 ? c1[k] + (c2[k] - c1[k]) * (t / .55) : c2[k] + (c3[k] - c2[k]) * ((t - .55) / .45);
          base[i + k] = ab * (0.92 + 0.16 * (1 - s));
        }
      }
    }
    function gota(px, py, fuerza = 420, radio = 2) {
      const x0 = Math.floor(px / ESC), y0 = Math.floor(py / ESC);
      for (let y = y0 - radio; y <= y0 + radio; y++) for (let x = x0 - radio; x <= x0 + radio; x++) {
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
        const d = Math.hypot(x - x0, y - y0); if (d <= radio) a[y * W + x] += fuerza * (1 - d / (radio + 1));
      }
    }
    function paso() {
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        b[i] = ((a[i - 1] + a[i + 1] + a[i - W] + a[i + W]) / 2 - b[i]) * 0.965;
      }
      const t = a; a = b; b = t;
      const d = img.data;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        const dx = a[i - 1] - a[i + 1], dy = a[i - W] - a[i + W];
        const luz = (dx + dy) * 0.55;            // brillo según la pendiente de la onda
        const brillo = Math.max(0, luz) * 0.6;   // reflejo
        const p = i * 4, q = i * 3;
        d[p] = base[q] + luz + brillo; d[p + 1] = base[q + 1] + luz + brillo; d[p + 2] = base[q + 2] + luz * 0.8 + brillo; d[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    function bucle(now) {
      if (!vivo || !cv.isConnected) { parar(); return; }
      if (now - ultimaGota > 1800 + Math.random() * 1600) { ultimaGota = now; gota(Math.random() * W * ESC, Math.random() * H * ESC, 260, 2); }
      paso();
      raf = requestAnimationFrame(bucle);
    }
    const mover = ev => { const r = cv.getBoundingClientRect(); gota(ev.clientX - r.left, ev.clientY - r.top, ev.pointerType === 'touch' ? 520 : 380, 2); };
    const tocar = ev => { const r = cv.getBoundingClientRect(); gota(ev.clientX - r.left, ev.clientY - r.top, 1400, 4); };
    const zona = cv.parentElement;
    tam();
    // estado inicial: algunas ondas suaves
    for (let k = 0; k < 4; k++) gota(Math.random() * W * ESC, Math.random() * H * ESC, 300, 3);
    if (reducido()) { for (let k = 0; k < 30; k++) paso(); return { cv, parar() {} }; }
    zona.addEventListener('pointermove', mover);
    zona.addEventListener('pointerdown', tocar);
    const ro = new ResizeObserver(() => tam()); ro.observe(cv);
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else if (vivo) raf = requestAnimationFrame(bucle); };
    document.addEventListener('visibilitychange', vis);
    raf = requestAnimationFrame(bucle);
    function parar() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); zona.removeEventListener('pointermove', mover); zona.removeEventListener('pointerdown', tocar); document.removeEventListener('visibilitychange', vis); }
    return { cv, parar };
  }

  function despuesDeRender() { animarAnillos(); montarAgua(); }
  return { anillo, despuesDeRender };
})();
