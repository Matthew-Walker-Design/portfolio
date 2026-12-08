/* Polaris — lining figures and punctuation, drawn to sit with the capitals.
   Same rules as the letters: round tops get one crown slit, flat-topped figures are slit over the
   stroke that holds the bar up, and every curve ends in a clean cut (no added terminal blocks). */
(function () {
  const P = window.Polaris, D = P.def, R = P.rect, Y = P.poly;

  // 0: a narrower O, same crown slit
  D('0', (G, p) => P.Oform(G, p.sb * 0.9, p.H, 500 + 60 * p.w, p.S * 1.0, p.h, p.o) + p.sb * 0.9);

  // 1: stem with a flag and a base slab; slit on the stem
  D('1', (G, p) => {
    const { S, T, O, H, sb, w } = p, FL = 120 + 30 * w, xs = sb + FL + 10;
    G.add(R(xs, 0, xs + S, H));
    G.add(Y([[xs + 1, H], [xs - FL, H - FL * 0.62], [xs - FL, H - FL * 0.62 - T * 0.9], [xs + 1, H - T * 1.25]]));
    P.slabB(G, xs - O * 1.1, xs + S + O * 1.1, 0, T);
    G.slit(xs + S / 2, H);
    return xs + S + O * 1.1 + sb;
  });

  // 2: upper bowl (top half + right shoulder) flows into one diagonal and a flat base with an upturned end
  D('2', (G, p) => {
    const { S, T, H, sb, w, h, o, sw, sv } = p, xL = sb * 0.9, W = 500 + 70 * w, rx = W / 2, cx = xL + rx, ry = H * 0.3, cy = H + o - ry;
    const ring = P.ring(cx, cy, rx, ry, rx - S, ry - h);
    G.add(P.clip(ring, 1, cy + ry * 0.1, true));                           // the crown, left end cut flat
    // the shoulder stops exactly where the diagonal starts, and the diagonal's top edge sits inside the shoulder
    const ys = cy - ry * 0.3, xo = cx + P.xAt(rx, ry, ys - cy);
    G.add(P.keep(ring, [cx, ys, cx + rx + 5, cy + ry * 0.2]));            // right shoulder
    G.add(Y([[xo - S * 1.02, ys + 2], [xo, ys + 2], [xL + S * 1.2, T - 1], [xL, T - 1]]));
    G.add(R(xL, 0, xL + W, T)); G.add(R(xL + W - sw, 0, xL + W, T + sv));
    G.slit(cx, H + o);
    return xL + W + sb * 0.9;
  });

  // 3: two right-facing bowls stacked; the open ends on the left are cut flat
  D('3', (G, p) => {
    const { S, H, sb, w, h, o } = p, xL = sb * 0.9, W = 490 + 70 * w, Wt = W * 0.9, k = P.stack(H, o, h, 0.47);
    const rT = Wt / 2, rB = W / 2, cxT = xL + W - rT, cxB = xL + rB;
    // both bowls are opened up to the same x, so the middle stroke has one clean left end
    const xm = cxT - rT * 0.12;
    G.add(P.sub(P.ring(cxT, k.cyT, rT, k.ryT, rT - S, k.ryT - h), [cxT - rT - 5, k.cyT - k.ryT - 5, xm, k.cyT + k.ryT * 0.1]));
    G.add(P.sub(P.ring(cxB, k.cyB, rB, k.ryB, rB - S * 1.04, k.ryB - h), [cxB - rB - 5, k.cyB - k.ryB * 0.1, xm, k.cyB + k.ryB + 5]));
    const ym = k.cyT - k.ryT; G.add(R(xm, ym, cxT, ym + h));               // flat middle stroke: one clean left end
    G.slit(cxT, H + o);
    return xL + W + sb * 0.9;
  });

  // 4: stem, diagonal and crossbar; the open top makes the stem the only top stroke, so it takes the slit
  D('4', (G, p) => {
    const { S, T, O, H, sb, w, bar } = p, xL = sb * 0.6, W = 540 + 70 * w, xs = xL + W * 0.62, yc = H * 0.24;
    G.add(R(xs, 0, xs + S, H));
    G.add(Y([[xs - S * 0.3, H], [xs + S * 0.6, H], [xL + S * 1.15, yc + 1], [xL, yc + 1]]));
    G.add(R(xL, yc, xL + W, yc + bar));
    P.slabB(G, xs - O, xs + S + O, 0, T);
    G.slit(xs + S / 2, H);
    return xL + W + sb;
  });

  // 5: flat top bar (arm serif like E), short vertical, then a bowl whose lower end is cut flat
  D('5', (G, p) => {
    const { S, T, H, sb, w, h, o, sw, sv } = p, xL = sb * 0.9, W = 500 + 70 * w, rx = W / 2, ry = H * 0.34, cy = ry - o, cx = xL + rx;
    // the bowl's whole upper-left quarter is removed; a flat top stroke replaces it, meeting the curve at its crown
    G.add(P.sub(P.ring(cx, cy, rx, ry, rx - S * 1.04, ry - h), [cx - rx - 5, cy - ry * 0.25, cx, cy + ry + 5]));
    const xv = xL + S * 0.15;
    G.add(R(xv, cy + ry - h, xv + S, H));
    G.add(R(xv, cy + ry - h, cx, cy + ry));                                   // join the vertical to the bowl's top
    const xe = xL + W * 0.95;
    G.add(R(xv, H - T, xe, H)); G.add(R(xe - sw, H - T - sv * 0.8, xe, H));
    G.slit(xv + S / 2, H);
    return xL + W + sb * 0.9;
  });

  // 6: a closed bowl plus the left side and crown of a taller ring; the crown ends in a flat cut. 9 is 6 turned over.
  D('6', (G, p) => {
    const { S, H, sb, w, h, o } = p, xL = sb * 0.9, W = 520 + 70 * w, rx = W / 2, cx = xL + rx, ryb = H * 0.31, cyb = ryb - o, ryu = H + o - cyb;
    G.add(P.ring(cx, cyb, rx, ryb, rx - S, ryb - h));
    const U = P.ring(cx, cyb, rx, ryu, rx - S, ryu - h);
    G.add(P.keep(U, [cx - rx - 5, cyb, cx + 1, H + o + 5]));
    G.add(P.keep(U, [cx, cyb + ryu * 0.66, cx + rx * 0.9, H + o + 5]));
    if (!G.noSlit) G.slit(cx, H + o);
    return xL + W + sb * 0.9;
  });
  D('9', (G, p) => {
    G.noSlit = true; const adv = P.glyphs['6'](G, p); G.noSlit = false;
    G.map(([x, y]) => [adv - x, p.H - y]);
    G.slit(adv / 2, p.H + p.o);
    return adv;
  });

  // 7: top bar with a left arm serif, one diagonal; slit over the diagonal, which holds the bar up
  D('7', (G, p) => {
    const { S, T, H, sb, w, sw, sv } = p, xL = sb * 0.9, W = 500 + 60 * w, dw = S * 1.3;
    G.add(R(xL, H - T, xL + W, H)); G.add(R(xL, H - T - sv, xL + sw, H));
    G.add(Y([[xL + W - dw, H - T + 1], [xL + W, H - T + 1], [xL + W * 0.38 + S * 0.5, 0], [xL + W * 0.38 - S * 0.6, 0]]));
    G.slit(xL + W - dw / 2, H);
    return xL + W + sb * 0.9;
  });

  // 8: two closed bowls, the upper one narrower; crown slit
  D('8', (G, p) => {
    const { S, H, sb, w, h, o } = p, xL = sb * 0.9, W = 500 + 60 * w, Wt = W * 0.88, cx = xL + W / 2, k = P.stack(H, o, h, 0.47);
    G.add(P.ring(cx, k.cyT, Wt / 2, k.ryT, Wt / 2 - S * 0.95, k.ryT - h));
    G.add(P.ring(cx, k.cyB, W / 2, k.ryB, W / 2 - S * 1.02, k.ryB - h));
    G.slit(cx, H + o);
    return xL + W + sb * 0.9;
  });

  // ---- punctuation: square dots (they match the slab serifs), placed for an all-caps line ----
  const dot = (G, p, x, y) => { const r = p.S * 0.6; G.add(R(x - r, y - r, x + r, y + r)); };
  const dr = (p) => p.S * 0.6, mid = (p) => p.H * 0.42;
  D('.', (G, p) => { const r = dr(p), x = p.sb + r; dot(G, p, x, r); return x + r + p.sb; });
  D('·', (G, p) => { const r = dr(p), x = p.sb + r; dot(G, p, x, mid(p)); return x + r + p.sb; });
  D(':', (G, p) => { const r = dr(p), x = p.sb + r; dot(G, p, x, r); dot(G, p, x, p.H * 0.62 - r); return x + r + p.sb; });
  const comma = (G, p, x) => { const r = dr(p); dot(G, p, x, r); G.add(Y([[x - r, r], [x + r, r], [x - r * 0.1, -r * 1.9], [x - r * 1.05, -r * 1.9]])); };
  D(',', (G, p) => { const r = dr(p), x = p.sb + r * 1.1; comma(G, p, x); return x + r + p.sb; });
  D(';', (G, p) => { const r = dr(p), x = p.sb + r * 1.1; comma(G, p, x); dot(G, p, x, p.H * 0.62 - r); return x + r + p.sb; });
  const tick = (G, p, cx) => G.add(Y([[cx - p.S * 0.45, p.H], [cx + p.S * 0.45, p.H], [cx + p.S * 0.3, p.H * 0.66], [cx - p.S * 0.3, p.H * 0.66]]));
  D("'’", (G, p) => { const cx = p.sb + p.S * 0.45; tick(G, p, cx); return cx + p.S * 0.45 + p.sb; });
  D('"', (G, p) => { const cx = p.sb + p.S * 0.45, c2 = cx + p.S * 1.25; tick(G, p, cx); tick(G, p, c2); return c2 + p.S * 0.45 + p.sb; });

  // ! is a stroke that reaches the cap line, so it carries a slit like I
  D('!', (G, p) => {
    const { S, H, sb } = p, r = dr(p), cx = sb + Math.max(r, S * 0.55);
    G.add(Y([[cx - S * 0.55, H], [cx + S * 0.55, H], [cx + S * 0.38, H * 0.3], [cx - S * 0.38, H * 0.3]]));
    dot(G, p, cx, r); G.slit(cx, H);
    return cx + Math.max(r, S * 0.55) + sb;
  });

  // ? : the 2's crown and shoulder, a short stem, a square dot; crown slit
  D('?', (G, p) => {
    const { S, H, sb, w, h, o } = p, xL = sb * 0.9, W = 440 + 60 * w, rx = W / 2, cx = xL + rx, ry = H * 0.3, cy = H + o - ry, r = dr(p);
    const ring = P.ring(cx, cy, rx, ry, rx - S, ry - h);
    G.add(P.clip(ring, 1, cy + ry * 0.1, true)); G.add(P.keep(ring, [cx, cy - ry - 5, cx + rx + 5, cy + 1]));
    G.add(R(cx - S / 2, H * 0.28, cx + S / 2, cy - ry + h));
    dot(G, p, cx, r); G.slit(cx, H + o);
    return xL + W + sb * 0.9;
  });

  // # : two upright stems that reach the cap line (so each carries a slit, rule 1) crossed by two bars
  D('#', (G, p) => {
    const { S, H, sb, w, bar } = p, xL = sb, W = 560 + 60 * w, sw = S * 0.82, b = bar * 0.85;
    const x1 = xL + W * 0.3 - sw / 2, x2 = xL + W * 0.7 - sw / 2;
    G.add(R(x1, 0, x1 + sw, H)); G.add(R(x2, 0, x2 + sw, H));
    G.add(R(xL, H * 0.27, xL + W, H * 0.27 + b)); G.add(R(xL, H * 0.73 - b, xL + W, H * 0.73));
    G.slit(x1 + sw / 2, H); G.slit(x2 + sw / 2, H);
    return xL + W + sb;
  });

  // & : a small closed loop on top (crown slit, rule 2), a larger open bowl below, and one straight leg
  // running from the loop down to the baseline at the right, crossed by a short flat arm
  D('&', (G, p) => {
    const { S, H, sb, w, h, o, bar } = p, xL = sb * 0.9, W = 640 + 80 * w;
    const rxT = W * 0.25, ryT = H * 0.22, cxT = xL + W * 0.38, cyT = H + o - ryT;
    const rxB = W * 0.4, ryB = H * 0.31, cxB = xL + rxB, cyB = ryB - o;
    G.add(P.ring(cxT, cyT, rxT, ryT, rxT - S * 0.92, ryT - h * 0.9));
    // leg: its flat top sits inside the loop's bottom stroke, then runs straight down to the baseline at the right
    const lw = S * 1.18, yl = cyT - ryT + h * 0.45, xl = cxT - rxT * 0.42;
    G.add(Y([[xl, yl], [xl + lw, yl], [xL + W, 0], [xL + W - lw, 0]]));
    // lower bowl: trimmed exactly along the leg's left edge, so the bowl runs into the leg with no stub
    const ax = xl, ay = yl, bx = xL + W - lw, by = 0, mid = (lw * 0.5);
    const side = (x, y) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);     // >0 on the bowl's side of the leg edge
    const keepSide = Math.sign(side(cxB, cyB));
    const cut = (c) => { const out = [], n = c.length; for (let i = 0; i < n; i++){ const A = c[i], B = c[(i + 1) % n];
      // trim line sits half a leg-width inside the leg, so the bowl's ends are buried in the leg
      const ia = side(A[0] - mid, A[1]) * keepSide >= 0, ib = side(B[0] - mid, B[1]) * keepSide >= 0;
      if (ia) out.push(A);
      if (ia !== ib){ const sa = side(A[0] - mid, A[1]), sb2 = side(B[0] - mid, B[1]), t = sa / (sa - sb2); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } }
      return out.length > 2 ? out : null; };
    G.add(P.ring(cxB, cyB, rxB, ryB, rxB - S * 1.04, ryB - h).map(cut).filter(Boolean));
    // arm: short flat bar crossing the leg at bowl height
    const ya = cyB + ryB * 0.35;
    G.add(R(cxB + rxB * 0.45, ya - bar * 0.45, xL + W + S * 0.1, ya + bar * 0.45));
    G.slit(cxT, H + o);
    return xL + W + S * 0.1 + sb * 0.9;
  });

  D('-', (G, p) => { const x = p.sb, Wd = 240 + 40 * p.w; G.add(R(x, mid(p) - p.bar / 2, x + Wd, mid(p) + p.bar / 2)); return x + Wd + p.sb; });
  D('–', (G, p) => { const x = p.sb * 0.5, Wd = 460 + 40 * p.w; G.add(R(x, mid(p) - p.bar * 0.45, x + Wd, mid(p) + p.bar * 0.45)); return x + Wd + p.sb * 0.5; });

  const paren = (G, p, left) => {
    const top = p.H + 70, bot = -110, cy = (top + bot) / 2, ry = (top - bot) / 2, rx = ry * 0.5, sv = p.S * 0.85;
    const cx = left ? p.sb + rx : p.sb - rx * 0.45;
    const ring = P.ring(cx, cy, rx, ry, rx - sv, ry - p.S * 0.55);
    if (left) { G.add(P.keep(ring, [cx - rx - 5, -1e4, cx - rx * 0.45, 1e4])); return cx - rx * 0.45 + p.sb; }
    G.add(P.keep(ring, [cx + rx * 0.45, -1e4, cx + rx + 5, 1e4])); return cx + rx + p.sb;
  };
  D('(', (G, p) => paren(G, p, true));
  D(')', (G, p) => paren(G, p, false));

  D('/', (G, p) => { const x = p.sb * 0.5, Wd = 320 + 30 * p.w, k = p.S * 1.05; G.add(Y([[x, -40], [x + k, -40], [x + Wd, p.H + 40], [x + Wd - k, p.H + 40]])); return x + Wd + p.sb * 0.5; });

  D('+', (G, p) => {
    const x = p.sb, Wd = 440 + 40 * p.w, cx = x + Wd / 2, cy = mid(p), b = p.bar * 0.9;
    G.add(R(x, cy - b / 2, x + Wd, cy + b / 2)); G.add(R(cx - b / 2, cy - Wd / 2, cx + b / 2, cy + Wd / 2));
    return x + Wd + p.sb;
  });
  D('=', (G, p) => {
    const x = p.sb, Wd = 440 + 40 * p.w, cy = mid(p), b = p.bar * 0.8, gap = 50 + b * 0.4;
    G.add(R(x, cy + gap / 2, x + Wd, cy + gap / 2 + b)); G.add(R(x, cy - gap / 2 - b, x + Wd, cy - gap / 2));
    return x + Wd + p.sb;
  });
})();
