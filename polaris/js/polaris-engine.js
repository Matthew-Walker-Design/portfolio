/* Polaris — parametric glyph engine
   Every glyph is drawn from primitives (rects, polygons, superelliptic rings) in a
   1000-unit em, as a function of weight w (0 = Light, 1 = Black). Slits are
   subtracted at the end, so they cut cleanly through any overlapping strokes. */
(function () {
  const P = (window.Polaris = {});
  const lerp = (a, b, t) => a + (b - a) * t;
  P.lerp = lerp;
  P.UPM = 1000; P.CAP = 700; P.XH = 490; P.ASC = 740; P.DESC = -220;
  P.E = 2.15; // superellipse exponent: rounds are a touch squarer than circles, like Rockwell

  // Weight-dependent design parameters. w = 0.67 matches the reference N (≈ Rockwell Bold).
  P.params = function (w) {
    const S = 46 + 96 * w;           // cap stem
    const T = 42 + 86 * w;           // slab (serif) thickness
    const O = 46 + 40 * w;           // serif overhang past the stem
    const s = S * 0.9, t = T * 0.86; // lowercase stem / slab
    return {
      w, S, T, O, s, t,
      Ol: O * 0.82,
      g: 20 + 24 * w,                // slit width
      sb: 34 + 22 * w,               // base sidebearing (opened up for signage: serifs never crowd each other)
      H: P.CAP, X: P.XH, A: P.ASC, D: P.DESC,
      o: 10, ol: 8,                  // overshoot for rounds
      h: S * 0.78, hl: s * 0.8,      // horizontal thickness of rounds
      bar: S * 0.82, barl: s * 0.82, // crossbars
      sw: S * 0.72, sv: T * 0.78,    // arm-end serif width / drop
      // ONE slit for the whole family: same width (g) and same depth (sd) on every glyph,
      // whether it cuts a slab serif or the crown of a round letter
      sd: Math.min(T, S * 0.78) * 0.55,
    };
  };

  // ---------- geometry ----------
  function area(c) { let a = 0; for (let i = 0, n = c.length; i < n; i++) { const p = c[i], q = c[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
  function orient(c, pos) { return (area(c) > 0) === pos ? c : c.slice().reverse(); }
  P.rect = (x0, y0, x1, y1) => [orient([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true)];
  P.poly = (pts) => [orient(pts, true)];
  function sup(cx, cy, rx, ry, n) {
    const pts = [], e = 2 / P.E;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      pts.push([cx + rx * Math.sign(c) * Math.pow(Math.abs(c), e), cy + ry * Math.sign(s) * Math.pow(Math.abs(s), e)]);
    }
    return pts;
  }
  P.disc = (cx, cy, rx, ry) => [orient(sup(cx, cy, rx, ry, 64), true)];
  P.ring = (cx, cy, rxo, ryo, rxi, ryi) => [orient(sup(cx, cy, rxo, ryo, 128), true), orient(sup(cx, cy, rxi, ryi, 128), false)];
  // half-width of a superellipse at vertical offset dy from its centre
  P.xAt = (rx, ry, dy) => rx * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(dy) / ry), P.E)), 1 / P.E);

  function clipC(c, ax, v, ge) {
    const out = [], n = c.length;
    for (let i = 0; i < n; i++) {
      const A = c[i], B = c[(i + 1) % n];
      const ia = ge ? A[ax] >= v : A[ax] <= v, ib = ge ? B[ax] >= v : B[ax] <= v;
      if (ia) out.push(A);
      if (ia !== ib) {
        const t = (v - A[ax]) / (B[ax] - A[ax]);
        out.push(ax ? [A[0] + (B[0] - A[0]) * t, v] : [v, A[1] + (B[1] - A[1]) * t]);
      }
    }
    return out.length >= 3 ? out : null;
  }
  // keep the part of a shape on one side of x=v (ax 0) or y=v (ax 1)
  P.clip = (shape, ax, v, ge) => { if (!shape) return null; const cs = shape.map((c) => clipC(c, ax, v, ge)).filter(Boolean); return cs.length ? cs : null; };
  P.keep = (shape, r) => { let s = shape; s = P.clip(s, 0, r[0], true); s = P.clip(s, 0, r[2], false); s = P.clip(s, 1, r[1], true); s = P.clip(s, 1, r[3], false); return s; };
  function bbox(shape) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const c of shape) for (const p of c) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; }
  // shape minus rectangle r -> list of (overlapping) pieces whose union is the difference
  P.sub = (shape, r) => {
    const b = bbox(shape);
    if (b[2] <= r[0] || b[0] >= r[2] || b[3] <= r[1] || b[1] >= r[3]) return [shape];
    return [P.clip(shape, 0, r[0], false), P.clip(shape, 0, r[2], true), P.clip(shape, 1, r[1], false), P.clip(shape, 1, r[3], true)].filter(Boolean);
  };

  // ---------- glyph builder ----------
  P.GB = class {
    constructor(p) { this.p = p; this.shapes = []; this.slits = []; }
    add(s) { if (!s || !s.length) return; if (typeof s[0][0][0] === 'number') this.shapes.push(s); else for (const x of s) this.add(x); }
    // depth is fixed family-wide (p.sd); the argument is ignored so no glyph can drift from the system
    slit(xc, ytop) { const g = this.p.g, d = this.p.sd; this.slits.push([xc - g / 2, ytop - d, xc + g / 2, ytop + 3]); }
    map(fn) { // transform every point (fn must preserve orientation, e.g. 180° rotation)
      this.shapes = this.shapes.map((sh) => sh.map((c) => c.map(fn)));
    }
  };

  // ---------- shared construction helpers ----------
  P.slabT = (G, x0, x1, top, T, slitX) => { G.add(P.rect(x0, top - T, x1, top)); if (slitX != null) G.slit(slitX, top, T * 0.56); };
  P.slabB = (G, x0, x1, bot, T) => G.add(P.rect(x0, bot, x1, bot + T));
  // D-shaped bowl attached to a stem: straight top/bottom strokes then a half ring
  P.bowl = (G, xL, y0, y1, xR, th, sv, rxf) => {
    const ry = (y1 - y0) / 2, rx = Math.min(ry * (rxf || 1), xR - xL - 1), cx = xR - rx, cy = (y0 + y1) / 2;
    G.add(P.rect(xL, y1 - th, cx + 1, y1)); G.add(P.rect(xL, y0, cx + 1, y0 + th));
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - sv, ry - th), 0, cx, true));
  };
  // n-style arch from the stem at xa to a right stem at x2
  P.arch = (G, xa, x2, top, s, hl, o) => {
    const rx = (x2 + s - xa) / 2, cx = xa + rx, ry = Math.min(rx * 0.92, top * 0.5), cy = top + o - ry;
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - s, ry - hl), 1, cy, true));
    G.add(P.rect(x2, 0, x2 + s, cy + 1));
    return cy;
  };
  // C: an O with its right side opened. Both terminals end in clean horizontal cuts (no added beaks)
  P.Cform = (G, xL, top, W, sv, sh, T, o) => {
    const rx = W / 2, ry = top / 2 + o, cx = xL + rx, cy = top / 2;
    G.add(P.sub(P.ring(cx, cy, rx, ry, rx - sv, ry - sh), [cx + rx * 0.2, cy - ry * 0.36, cx + rx + 5, cy + ry * 0.36]));
    G.slit(cx, top + o);
    return cx + rx;
  };
  // O / o / 0
  P.Oform = (G, xL, top, W, sv, sh, o) => {
    const rx = W / 2, ry = top / 2 + o, cx = xL + rx;
    G.add(P.ring(cx, top / 2, rx, ry, rx - sv, ry - sh));
    G.slit(cx, top + o);
    return xL + W;
  };
  // two stacked rings whose middle strokes coincide (used by S, s, 3, 8)
  P.stack = (top, o, sh, f) => { const sum = (top + 2 * o + sh) / 2, ryT = sum * f, ryB = sum - ryT; return { ryT, ryB, cyT: top + o - ryT, cyB: -o + ryB }; };
  // S: two stacked half-rings sharing one spine. Terminals are clean horizontal cuts:
  // the top one on the right, the bottom one on the left, at matching heights (no added blocks)
  P.Sform = (G, xL, top, W, sv, sh, T, o) => {
    const Wt = W * 0.92, cx = xL + W / 2, k = P.stack(top, o, sh, 0.47);
    const rT = P.ring(cx, k.cyT, Wt / 2, k.ryT, Wt / 2 - sv, k.ryT - sh);
    const rB = P.ring(cx, k.cyB, W / 2, k.ryB, W / 2 - sv, k.ryB - sh);
    const yt = k.cyT + k.ryT * 0.08, yb = k.cyB - k.ryB * 0.08;
    G.add(P.sub(rT, [cx, k.cyT - k.ryT - 5, cx + Wt, yt]));
    G.add(P.sub(rB, [cx - W, yb, cx, k.cyB + k.ryB + 5]));
    G.slit(cx, top + o);
    return xL + W;
  };
  // V-shape (thick left, thin right). q = {x, top, S, T, O, W}
  P.Vform = (G, q, noRightTop) => {
    const xL = q.x, xR = xL + q.W, cx = (xL + xR) / 2, lw = q.S * 1.22, rw = q.S * 0.72, bw = q.S * 0.95;
    G.add(P.poly([[xL, q.top], [xL + lw, q.top], [cx + bw / 2, 0], [cx - bw / 2, 0]]));
    if (!noRightTop) G.add(P.poly([[xR - rw, q.top], [xR, q.top], [cx + bw / 2, 0], [cx + bw / 2 - rw * 0.9, 0]]));
    P.slabT(G, xL - q.O * 0.8, xL + lw + q.O * 0.6, q.top, q.T, xL + lw / 2);
    P.slabT(G, xR - rw - q.O * 0.6, xR + q.O * 0.8, q.top, q.T, xR - rw / 2);
    return { right: xR + q.O * 0.8, cx, bw, rw, xR };
  };
  P.Wform = (G, q) => {
    const xL = q.x, xR = xL + q.W, b1 = xL + q.W * 0.26, b2 = xL + q.W * 0.74, xm = xL + q.W / 2;
    const tk = q.S * 1.12, tn = q.S * 0.66, bw = q.S * 0.8, ap = q.S * 0.9, top = q.top;
    G.add(P.poly([[xL, top], [xL + tk, top], [b1 + bw / 2, 0], [b1 - bw / 2, 0]]));
    G.add(P.poly([[xm - ap / 2, top], [xm - ap / 2 + tn, top], [b1 + bw / 2, 0], [b1 + bw / 2 - tn * 0.9, 0]]));
    G.add(P.poly([[xm + ap / 2 - tk, top], [xm + ap / 2, top], [b2 + bw / 2, 0], [b2 - bw / 2, 0]]));
    G.add(P.poly([[xR - tn, top], [xR, top], [b2 + bw / 2, 0], [b2 + bw / 2 - tn * 0.9, 0]]));
    P.slabT(G, xL - q.O * 0.6, xL + tk + q.O * 0.5, top, q.T, xL + tk / 2);
    P.slabT(G, xR - tn - q.O * 0.5, xR + q.O * 0.6, top, q.T, xR - tn / 2);
    G.slit(xm, top, q.T * 0.56);
    return xR + q.O * 0.6;
  };
  P.Xform = (G, q) => {
    const xL = q.x, xR = xL + q.W, tk = q.S * 1.2, tn = q.S * 0.72, top = q.top;
    G.add(P.poly([[xL, top], [xL + tk, top], [xR, 0], [xR - tk, 0]]));
    G.add(P.poly([[xR - tn, top], [xR, top], [xL + tn, 0], [xL, 0]]));
    P.slabT(G, xL - q.O * 0.7, xL + tk + q.O * 0.5, top, q.T, xL + tk / 2);
    P.slabT(G, xR - tn - q.O * 0.5, xR + q.O * 0.7, top, q.T, xR - tn / 2);
    P.slabB(G, xL - q.O * 0.7, xL + tn + q.O * 0.5, 0, q.T);
    P.slabB(G, xR - tk - q.O * 0.5, xR + q.O * 0.7, 0, q.T);
    return xR + q.O * 0.7;
  };
  P.Zform = (G, q) => {
    const xL = q.x, xR = xL + q.W, top = q.top, T = q.T, sw = q.S * 0.72, sv = T * 0.78, dw = q.S * 1.35;
    G.add(P.rect(xL, top - T, xR, top)); G.add(P.rect(xL, top - T - sv, xL + sw, top));
    G.add(P.rect(xL, 0, xR, T)); G.add(P.rect(xR - sw, 0, xR, T + sv));
    G.add(P.poly([[xR - dw, top - T + 1], [xR, top - T + 1], [xL + dw, T - 1], [xL, T - 1]]));
    // the slit sits over the stroke that holds the bar up: the diagonal, at the top right
    G.slit(xR - dw / 2, top);
    return xR;
  };
  // K-style arm + leg off a stem whose right edge is xs. q = {top, S, T, O, W}
  P.Kform = (G, xs, q) => {
    const top = q.top, T = q.T, xaR = xs + q.W, xLR = xaR + q.W * 0.08, aw = q.S * 0.92, lw = q.S * 1.18;
    const yA = top * 0.22, kH = aw * 1.25, yTop = top - T + 1;
    G.add(P.poly([[xs - 1, yA], [xaR, yTop], [xaR - aw, yTop], [xs - 1, yA + kH]]));
    P.slabT(G, xaR - aw - q.O * 0.6, xaR + q.O * 0.7, top, T, xaR - aw / 2);
    const up = (y) => xs + ((y - yA - kH) / (yTop - yA - kH)) * (xaR - aw - xs);
    const lo = (y) => xs + ((y - yA) / (yTop - yA)) * (xaR - xs);
    const yk = top * 0.5;
    G.add(P.poly([[up(yk), yk], [lo(yk), yk], [xLR, 0], [xLR - lw, 0]]));
    P.slabB(G, xLR - lw - q.O * 0.5, xLR + q.O * 0.7, 0, T);
    return xLR + q.O * 0.7;
  };

  // ---------- registry, build, cache ----------
  P.glyphs = {};
  P.def = (chars, fn) => { for (const ch of chars) P.glyphs[ch] = fn; };
  const cache = new Map();
  function toD(contours) {
    let d = '';
    for (const c of contours) { d += 'M' + c[0][0].toFixed(1) + ' ' + c[0][1].toFixed(1); for (let i = 1; i < c.length; i++) d += 'L' + c[i][0].toFixed(1) + ' ' + c[i][1].toFixed(1); d += 'Z'; }
    return d;
  }
  // Merge every construction piece into one clean outline and cut the slits out of it, so a glyph is a
  // single set of non-overlapping contours. Overlapping pieces leave hairline seams when anti-aliased.
  const MS = 100;
  P.merge = (shapes, slits) => {
    const CL = window.ClipperLib; if (!CL) return null;
    const toP = (c) => c.map((pt) => ({ X: Math.round(pt[0] * MS), Y: Math.round(pt[1] * MS) }));
    const subj = []; for (const sh of shapes) for (const c of sh) subj.push(toP(c));
    const clip = slits.map((r) => toP([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]));
    const cl = new CL.Clipper(), u = new CL.Paths();
    cl.AddPaths(subj, CL.PolyType.ptSubject, true);
    cl.Execute(CL.ClipType.ctUnion, u, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
    let res = u;
    if (clip.length){ const c2 = new CL.Clipper(), d = new CL.Paths(); c2.AddPaths(u, CL.PolyType.ptSubject, true); c2.AddPaths(clip, CL.PolyType.ptClip, true);
      c2.Execute(CL.ClipType.ctDifference, d, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero); res = d; }
    res = CL.Clipper.CleanPolygons(res, 0.25 * MS);
    return res.filter((c) => c.length > 2).map((c) => c.map((pt) => [pt.X / MS, pt.Y / MS]));
  };
  P.raw = (ch, w) => { // unfinalized builder (used by glyphs that derive from others)
    const p = P.params(w), G = new P.GB(p); const adv = P.glyphs[ch](G, p); return { G, adv, p };
  };
  // Polaris is a capitals-only face: lowercase input is set in capitals
  P.build = (ch, w) => {
    if (!P.glyphs[ch] && ch !== ch.toUpperCase() && P.glyphs[ch.toUpperCase()]) ch = ch.toUpperCase();
    w = Math.round(Math.min(1, Math.max(0, w)) * 200) / 200;
    const key = ch + '|' + w;
    let r = cache.get(key);
    if (r) return r;
    if (ch === ' ') { r = { adv: 250 + 40 * w, contours: [], d: '', slits: [] }; }
    else if (!P.glyphs[ch]) return null;
    else {
      const { G, adv } = P.raw(ch, w);
      let contours = P.merge(G.shapes, G.slits);
      if (!contours){ // no geometry library: fall back to overlapping pieces
        let shapes = G.shapes;
        for (const sl of G.slits) shapes = shapes.flatMap((sh) => P.sub(sh, sl));
        contours = shapes.flat();
      }
      r = { adv, contours, d: toD(contours), slits: G.slits };
    }
    if (cache.size > 6000) cache.clear();
    cache.set(key, r);
    return r;
  };

  // ---------- kerning (font units) ----------
  const K = {};
  const kern = (lefts, rights, v) => { for (const a of lefts) for (const b of rights) K[a + b] = v; };
  // capitals-only pairs: diagonals and open shapes tuck together, rounds sit closer to open letters
  kern('A', 'VWY', -60); kern('VWY', 'A', -60); kern('A', 'T', -50); kern('T', 'A', -50);
  kern('L', 'TVWY', -70); kern('L', 'OCGQ', -20); kern('L', '\'"’', -60);
  kern('PF', 'A', -45); kern('PFTVWY', '.,', -70); kern('PF', '&', -20);
  kern('T', 'OCGQS', -25); kern('OCGQ', 'T', -25); kern('VWY', 'OCGQ', -25); kern('OCGQD', 'VWY', -25);
  kern('OD', 'AX', -20); kern('AX', 'OCGQ', -20); kern('KX', 'OCGQ', -25); kern('R', 'TVWY', -25);
  kern('VWY', 'J', -40); kern('A', 'J', 10); kern('T', 'J', -35);
  P.kern = (a, b) => K[a.toUpperCase() + b.toUpperCase()] || 0;
  P.chars = () => Object.keys(P.glyphs);

  // ---------- OpenType export (static instance) via opentype.js ----------
  P.toFont = function (w, slantDeg, styleName) {
    const ot = window.opentype; const k = Math.tan((slantDeg * Math.PI) / 180), yc = P.XH / 2;
    const glyphs = [new ot.Glyph({ name: '.notdef', unicode: 0, advanceWidth: 500, path: new ot.Path() })];
    const sp = P.build(' ', w);
    glyphs.push(new ot.Glyph({ name: 'space', unicode: 32, advanceWidth: Math.round(sp.adv), path: new ot.Path() }));
    const CL = window.ClipperLib, SC = 10;
    for (const ch of P.chars()) {
      const g = P.build(ch, w); const path = new ot.Path();
      // shear for italic, then merge the overlapping construction pieces into clean outlines
      let paths = g.contours.map((c) => c.map((pt) => ({ X: Math.round((pt[0] + k * (pt[1] - yc)) * SC), Y: Math.round(pt[1] * SC) })));
      if (CL) {
        const cl = new CL.Clipper(), sol = new CL.Paths();
        cl.AddPaths(paths, CL.PolyType.ptSubject, true);
        cl.Execute(CL.ClipType.ctUnion, sol, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
        paths = CL.Clipper.CleanPolygons(sol, 0.6 * SC);
      }
      for (const c of paths) {
        if (c.length < 3) continue;
        c.forEach((pt, i) => { const x = Math.round(pt.X / SC), y = Math.round(pt.Y / SC); i ? path.lineTo(x, y) : path.moveTo(x, y); });
        path.close();
      }
      const uni = (c) => new ot.Glyph({ name: 'uni' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'), unicode: c.codePointAt(0), advanceWidth: Math.round(g.adv), path });
      glyphs.push(uni(ch));
      // capitals-only: typing lowercase in the installed font still sets the capital
      if (ch !== ch.toLowerCase() && !P.glyphs[ch.toLowerCase()]) glyphs.push(uni(ch.toLowerCase()));
    }
    return new ot.Font({ familyName: 'Polaris', styleName, unitsPerEm: 1000, ascender: 800, descender: -240, glyphs });
  };
})();
