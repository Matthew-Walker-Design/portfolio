/* Polaris type tester — interaction layer */
(function () {
  const P = window.Polaris, NS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const YC = 245; // italic shear pivot (font units), keeps slanted glyphs centred in their advance
  const w2W = (w) => Math.round(300 + 600 * w), W2w = (W) => (W - 300) / 600;
  const rad = (d) => (d * Math.PI) / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const slitD = (sl) => sl.map((r) => `M${r[0].toFixed(1)} ${r[1].toFixed(1)}H${r[2].toFixed(1)}V${r[3].toFixed(1)}H${r[0].toFixed(1)}Z`).join('');

  // static text -> svg markup in font units, baseline at y=0, y pointing down
  function textSVG(text, w, slant, withSlits) {
    const k = Math.tan(rad(slant || 0)); let x = 0, ink = '', sl = '', prev = null;
    for (const ch of text) {
      const g = P.build(ch, w); if (!g) { x += 300; prev = null; continue; }
      if (prev) x += P.kern(prev, ch);
      const tf = `matrix(1 0 ${k.toFixed(4)} -1 ${(x - k * YC).toFixed(1)} 0)`;
      ink += `<path transform="${tf}" d="${g.d}"/>`;
      if (withSlits && g.slits.length) sl += `<path class="sl" transform="${tf}" d="${slitD(g.slits)}"/>`;
      x += g.adv; prev = ch;
    }
    return { svg: ink + sl, width: x };
  }
  const fitBox = (width, slant) => { const pad = 40 + 130 * Math.tan(rad(slant || 0)); return `${-pad} -800 ${width + 2 * pad} 1060`; };

  // ---------- logo ----------
  (() => { const t = textSVG('POLARIS', 0.8, 0); const el = $('#logo'); el.setAttribute('viewBox', `0 -720 ${t.width} 740`); el.innerHTML = `<g fill="#eef1f8">${t.svg}</g>`; el.style.width = (26 * t.width) / 740 + 'px'; })();

  const hdr = document.querySelector('header');
  const onScroll = () => hdr.classList.toggle('solid', window.scrollY > window.innerHeight * 0.85);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- hero tester ----------
  const hero = $('#hero'), inks = $('#inks'), glows = $('#glows'), caret = $('#caret'), input = $('#input'), cross = $('#cross');
  const S = { text: 'Polaris', mode: 'prox', size: 200, em: 200, mouse: { x: 0, y: 0, active: false }, touched: false };
  let G = [];
  input.value = S.text;

  function sync() {
    const chars = [...S.text];
    while (G.length < chars.length) {
      const ink = document.createElementNS(NS, 'path'); ink.setAttribute('class', 'ink'); inks.appendChild(ink);
      const gl = document.createElementNS(NS, 'path'); gl.setAttribute('class', 'glow'); glows.appendChild(gl);
      G.push({ ink, gl, w: 0.05, k: 0, rot: (Math.random() - 0.5) * 300, spin: (Math.random() - 0.5) * 0.9, ph: Math.random() * 6.28, dd: null });
    }
    while (G.length > chars.length) { const g = G.pop(); g.ink.remove(); g.gl.remove(); }
    chars.forEach((c, i) => (G[i].ch = c));
  }
  sync();

  input.addEventListener('input', () => {
    const v = input.value.split('\n').slice(0, 3).join('\n');
    if (v !== input.value) input.value = v;
    S.text = v; S.touched = true; sync(); hint();
  });
  input.addEventListener('focus', () => hero.classList.add('focused'));
  input.addEventListener('blur', () => hero.classList.remove('focused'));
  const focusInput = () => { input.focus({ preventScroll: true }); const n = input.value.length; input.setSelectionRange(n, n); };
  hero.addEventListener('pointerdown', (e) => { if (!e.target.closest('#controls')) { e.preventDefault(); focusInput(); } });
  hero.addEventListener('mousedown', (e) => { if (!e.target.closest('#controls')) e.preventDefault(); });
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); S.mouse.x = e.clientX - r.left; S.mouse.y = e.clientY - r.top; S.mouse.active = true; });
  hero.addEventListener('pointerleave', () => (S.mouse.active = false));
  function hint() { if (S.touched) $('#hint').style.opacity = 0; }
  setTimeout(focusInput, 300);

  $$('#controls [data-mode]').forEach((b) => b.addEventListener('click', () => {
    S.mode = b.dataset.mode;
    $$('#controls [data-mode]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    hero.classList.toggle('axis', S.mode === 'axis');
    if (S.mode === 'zerog') G.forEach((g) => { g.rot = (Math.random() - 0.5) * 300; });
    focusInput();
  }));
  $('#glowBtn').addEventListener('click', (e) => { const on = hero.classList.toggle('starlight'); e.currentTarget.setAttribute('aria-pressed', on); focusInput(); });
  $('#size').addEventListener('input', (e) => (S.size = +e.target.value));

  // axis labels for Axis mode
  [['300', 'left:18px;top:50%'], ['900', 'right:18px;top:50%'], ['0° upright', 'left:50%;top:84px;transform:translateX(-50%)'], ['14° italic', 'left:50%;bottom:84px;transform:translateX(-50%)']]
    .forEach(([t, css]) => { const d = document.createElement('div'); d.className = 'axislbl'; d.textContent = t; d.style.cssText = css; cross.appendChild(d); });

  let running = true;
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) requestAnimationFrame(frame); }).observe(hero);

  function frame(now) {
    if (!running) return;
    const Wd = hero.clientWidth, Ht = hero.clientHeight, t = now / 1000, m = S.mouse;
    const lines = [[]]; G.forEach((g) => { if (g.ch === '\n') { lines.push([]); g.ink.setAttribute('d', ''); g.gl.setAttribute('d', ''); } else lines[lines.length - 1].push(g); });
    const widths = lines.map((line) => { let x = 0; line.forEach((g, j) => { const b = P.build(g.ch, g.w); g.b = b; g.adv = b ? b.adv : 300; if (j) x += P.kern(line[j - 1].ch, g.ch); g.off = x; x += g.adv; }); return x; });
    const maxw = Math.max(500, ...widths);
    const target = Math.min(S.size, ((Wd * 0.86) / maxw) * 1000, (Ht * 0.6) / (lines.length * 1.1));
    S.em += (target - S.em) * 0.12;
    const em = S.em, s = em / 1000, lh = em * 1.1, R = Math.max(140, em * 1.25);
    let avgW = 0, avgK = 0, n = 0, last = null;

    lines.forEach((line, li) => {
      const base = Ht / 2 + em * 0.33 + (li - (lines.length - 1) / 2) * lh, x0 = Wd / 2 - (widths[li] * s) / 2;
      line.forEach((g, i) => {
        const cx = x0 + (g.off + g.adv / 2) * s, cy = base - em * 0.32;
        const dx = m.x - cx, dy = m.y - cy, f = m.active ? Math.exp(-(dx * dx + dy * dy) / (R * R)) : 0;
        let tw, tk, float = 0;
        if (S.mode === 'axis') {
          tw = m.active ? clamp(m.x / Wd, 0, 1) : g.w; tk = m.active ? clamp(m.y / Ht, 0, 1) * 14 : g.k;
        } else if (S.mode === 'zerog') {
          tw = 0.25 + 0.65 * f; tk = 0;
          float = Math.sin(t * 0.7 + g.ph) * em * 0.07 * (1 - f);
          if (f > 0.3) g.rot -= ((((g.rot + 180) % 360) + 360) % 360 - 180) * 0.12; else g.rot += g.spin;
        } else {
          tw = m.active ? 0.1 + 0.9 * f : 0.42 + 0.3 * Math.sin(t * 1.1 - (g.off / 600) - li);
          tk = m.active ? clamp(dx / R, -1, 1) * f * 14 : 0;
        }
        if (S.mode !== 'zerog') g.rot -= ((((g.rot + 180) % 360) + 360) % 360 - 180) * 0.15;
        g.w += (tw - g.w) * 0.14; g.k += (tk - g.k) * 0.14;
        if (!g.b) return;
        if (g.dd !== g.b.d) { g.dd = g.b.d; g.ink.setAttribute('d', g.b.d); g.gl.setAttribute('d', slitD(g.b.slits)); }
        const k = Math.tan(rad(g.k)), gx = x0 + g.off * s, by = base + float;
        const tf = `rotate(${g.rot.toFixed(2)} ${cx.toFixed(1)} ${(cy + float).toFixed(1)}) matrix(${s} 0 ${s * k} ${-s} ${gx - s * k * YC} ${by})`;
        g.ink.setAttribute('transform', tf); g.gl.setAttribute('transform', tf);
        avgW += g.w; avgK += g.k; n++;
      });
      if (li === lines.length - 1) last = { x: x0 + widths[li] * s, base };
    });
    const cw = Math.max(2, em * 0.025);
    caret.setAttribute('x', last.x + em * 0.04); caret.setAttribute('y', last.base - em * 0.74);
    caret.setAttribute('width', cw); caret.setAttribute('height', em * 0.82);

    if (n) {
      const W = avgW / n, K = avgK / n;
      $('#rW').textContent = w2W(W); $('#rS').textContent = K.toFixed(1) + '°';
      $('#mW').style.width = W * 100 + '%'; $('#mS').style.width = (Math.abs(K) / 14) * 100 + '%';
    }
    if (S.mode === 'axis' && m.active) {
      cross.querySelector('.h').style.top = m.y + 'px'; cross.querySelector('.v').style.left = m.x + 'px';
      const tag = cross.querySelector('.tag'); tag.style.left = m.x + 'px'; tag.style.top = m.y + 'px';
      tag.textContent = `WGHT ${w2W(clamp(m.x / Wd, 0, 1))} · SLNT ${(clamp(m.y / Ht, 0, 1) * 14).toFixed(1)}°`;
    }
    drawSky(t, Wd, Ht);
    requestAnimationFrame(frame);
  }

  // ---------- starfield ----------
  const sky = $('#sky'), ctx = sky.getContext('2d');
  const stars = Array.from({ length: 240 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), tw: Math.random() * 6.28 }));
  function drawSky(t, Wd, Ht) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (sky.width !== Math.round(Wd * dpr) || sky.height !== Math.round(Ht * dpr)) { sky.width = Wd * dpr; sky.height = Ht * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, Wd, Ht);
    const px = S.mouse.active ? (S.mouse.x / Wd - 0.5) : 0, py = S.mouse.active ? (S.mouse.y / Ht - 0.5) : 0;
    for (const st of stars) {
      const a = 0.25 + 0.5 * st.z * (0.6 + 0.4 * Math.sin(t * (0.6 + st.z) + st.tw));
      const x = st.x * Wd - px * 30 * st.z, y = st.y * Ht - py * 30 * st.z;
      ctx.fillStyle = `rgba(214,224,255,${a})`; ctx.fillRect(x, y, 0.6 + st.z * 1.3, 0.6 + st.z * 1.3);
    }
    // Polaris: the fixed star
    const sx = Wd * 0.84 - px * 12, sy = Ht * 0.2 - py * 12, pulse = 1 + 0.08 * Math.sin(t * 1.4);
    const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, 40 * pulse);
    grd.addColorStop(0, 'rgba(255,226,160,.9)'); grd.addColorStop(0.15, 'rgba(255,210,122,.35)'); grd.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(sx, sy, 40 * pulse, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,.55)'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(sx - 26 * pulse, sy); ctx.lineTo(sx + 26 * pulse, sy); ctx.moveTo(sx, sy - 34 * pulse); ctx.lineTo(sx, sy + 34 * pulse); ctx.stroke();
  }

  // ---------- glyph explorer ----------
  const order = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; // capitals-only face
  const all = [...order, ...P.chars().filter((c) => !order.includes(c) && c !== '’')];
  const grid = $('#grid'); let sel = 'N';
  all.forEach((ch) => {
    const g = P.build(ch, 0.67), b = document.createElement('button');
    b.setAttribute('role', 'option'); b.setAttribute('aria-label', ch); b.dataset.ch = ch;
    b.innerHTML = `<svg viewBox="${g.adv / 2 - 530} -800 1060 1060"><path transform="scale(1,-1)" d="${g.d}"/></svg>`;
    b.addEventListener('click', () => { sel = ch; inspect(); });
    b.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) { sel = ch; inspect(); } });
    grid.appendChild(b);
  });
  const gW = $('#gW'), gS = $('#gS'), gR = $('#gR');
  function inspect() {
    const w = W2w(+gW.value), sl = +gS.value, r = +gR.value, k = Math.tan(rad(sl)), g = P.build(sel, w);
    $('#gWo').textContent = gW.value; $('#gSo').textContent = sl + '°'; $('#gRo').textContent = r + '°';
    $('#gChar').textContent = sel; $('#gUni').textContent = 'U+' + sel.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
    const x0 = g.adv / 2 - 500, tf = `rotate(${r} ${g.adv / 2} -350) matrix(1 0 ${k} -1 ${-k * YC} 0)`;
    const lines = [['ASC', -740], ['CAP', -700], ['X', -490], ['BASE', 0], ['DESC', 220]]
      .map(([n, y]) => `<line class="metric" x1="${x0}" x2="${x0 + 1000}" y1="${y}" y2="${y}"/><text class="mlabel" x="${x0 + 8}" y="${y - 6}">${n}</text>`).join('');
    const big = $('#gBig'); big.setAttribute('viewBox', `${x0} -860 1000 1140`);
    big.innerHTML = lines + `<g transform="${tf}"><path class="gl" d="${g.d}"/><path class="sl" d="${slitD(g.slits)}"/></g>`;
    $$('#grid button').forEach((b) => b.setAttribute('aria-selected', b.dataset.ch === sel));
  }
  [gW, gS, gR].forEach((el) => el.addEventListener('input', inspect));
  inspect();

  // ---------- orientation tiles ----------
  const oText = $('#oText');
  function orient() {
    const txt = oText.value || 'M', t = textSVG(txt, 0.67, 0, true), side = Math.max(t.width + 160, 1000), cx = t.width / 2, cy = -350;
    $('#orient').innerHTML = [0, 90, 180, 270].map((a) =>
      `<div class="tile"><svg viewBox="${cx - side / 2} ${cy - side / 2} ${side} ${side}"><g transform="rotate(${a} ${cx} ${cy})">${t.svg}</g></svg><span>${a}°${a === 0 ? ' · upright' : a === 180 ? ' · inverted' : ''}</span></div>`).join('');
  }
  oText.addEventListener('input', orient);
  $$('#orientWord [data-o]').forEach((b) => b.addEventListener('click', () => { oText.value = b.dataset.o; orient(); }));
  orient();

  // ---------- weight waterfall ----------
  const sample = 'Airlock M · Deck 7 · True North';
  $('#waterfall').innerHTML = [[300, 0, 'Light'], [400, 0, 'Regular'], [550, 0, 'Medium'], [700, 0, 'Bold'], [900, 0, 'Black'], [400, 12, 'Italic'], [700, 12, 'Bold Italic']]
    .map(([W, sl, name]) => { const t = textSVG(sample, W2w(W), sl); return `<div class="wline"><span>${name} ${W}</span><svg viewBox="${fitBox(t.width, sl)}">${t.svg}</svg></div>`; }).join('');

  // ---------- real fonts: write pad + downloads ----------
  const styles = [['Light', 300, 0], ['Regular', 400, 0], ['Bold', 700, 0], ['Black', 900, 0], ['Light Italic', 300, 12], ['Italic', 400, 12], ['Bold Italic', 700, 12], ['Black Italic', 900, 12]];
  const pad = $('#pad'), status = $('#fontStatus');
  $$('[data-pad]').forEach((b) => b.addEventListener('click', () => {
    const [wt, st] = b.dataset.pad.split(' '); pad.style.fontWeight = wt; pad.style.fontStyle = st;
    $$('[data-pad]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  }));
  pad.style.fontWeight = 700;
  const make = (name, W, sl) => P.toFont(W2w(W), sl, name);
  if (!window.opentype) { status.textContent = 'Font export needs an internet connection (opentype.js could not load).'; }
  else {
    setTimeout(async () => {
      try {
        for (const [name, W, sl] of styles.filter((s) => [400, 700].includes(s[1]))) {
          const ff = new FontFace('Polaris', make(name, W, sl).toArrayBuffer(), { weight: String(W), style: sl ? 'italic' : 'normal' });
          document.fonts.add(await ff.load());
        }
        status.textContent = 'Fonts ready: Polaris Regular, Bold, Italic and Bold Italic are installed in this page.';
      } catch (e) { status.textContent = 'Could not build the web fonts: ' + e.message; console.error(e); }
    }, 400);
    if (window.POLARIS_NO_DOWNLOAD) { $('#dl').remove(); } else $('#dl').innerHTML = styles.map(([n]) => `<button data-dl="${n}">Polaris ${n} .otf</button>`).join('');
    $$('[data-dl]').forEach((b) => b.addEventListener('click', () => { const s = styles.find((x) => x[0] === b.dataset.dl); make(...s).download(`Polaris-${s[0].replace(' ', '')}.otf`); }));
  }

  requestAnimationFrame(frame);
})();
