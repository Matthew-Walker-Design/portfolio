/* Polaris — capitals. Slit rules (one slit size and depth for the whole family):
   1. every stem or diagonal that reaches the cap line carries one slit, centred on it;
   2. a round top (C G O Q S, 0 2 3 6 8 9) carries one slit at the centre of its crown;
   3. a letter topped by a flat bar (E F T Z, 5 7) is slit over the stroke that holds the bar up.
   The baseline never carries a slit, so the cuts always point to the letter's true top. */
(function () {
  const P = window.Polaris, D = P.def, R = P.rect, Y = P.poly;

  D('A', (G, p) => {
    const { S, T, O, H, sb, w } = p;
    const bL = sb + O * 0.9, bR = bL + 560 + 110 * w, cx = (bL + bR) / 2 + S * 0.15;
    const ap = S * 1.55, axL = cx - ap / 2, axR = cx + ap / 2, lw = S * 0.72, rw = S * 1.28;
    G.add(Y([[axL, H], [axL + lw, H], [bL + lw, 0], [bL, 0]]));
    G.add(Y([[axR - rw, H], [axR, H], [bR, 0], [bR - rw, 0]]));
    P.slabT(G, axL - O * 0.8, axR, H, T, cx);
    P.slabB(G, bL - O * 0.9, bL + lw + O * 0.7, 0, T);
    P.slabB(G, bR - rw - O * 0.7, bR + O * 0.9, 0, T);
    const yb = H * 0.24, bt = p.bar;
    const lx = (y) => bL + ((axL - bL) * y) / H + lw * 0.5, rx = (y) => bR + ((axR - bR) * y) / H - rw * 0.5;
    G.add(Y([[lx(yb), yb], [rx(yb), yb], [rx(yb + bt), yb + bt], [lx(yb + bt), yb + bt]]));
    return bR + O * 0.9 + sb;
  });

  D('B', (G, p) => {
    const { S, T, O, H, sb, w } = p, x0 = sb + O, BW = 300 + 80 * w, th = T * 0.92, m = H * 0.535;
    G.add(R(x0, 0, x0 + S, H));
    P.slabT(G, x0 - O, x0 + S, H, T, x0 + S / 2); P.slabB(G, x0 - O, x0 + S, 0, T);
    P.bowl(G, x0, m - th / 2, H, x0 + S + BW * 0.86, th, S * 1.02, 0.95);
    P.bowl(G, x0, 0, m + th / 2, x0 + S + BW, th, S * 1.05, 0.95);
    return x0 + S + BW + sb;
  });

  D('C', (G, p) => P.Cform(G, p.sb * 0.9, p.H, 560 + 90 * p.w, p.S * 1.04, p.h, p.T, p.o) + p.sb * 0.8);

  D('D', (G, p) => {
    const { S, T, O, H, sb, w } = p, x0 = sb + O, DW = 420 + 80 * w;
    G.add(R(x0, 0, x0 + S, H));
    P.slabT(G, x0 - O, x0 + S, H, T, x0 + S / 2); P.slabB(G, x0 - O, x0 + S, 0, T);
    P.bowl(G, x0, 0, H, x0 + S + DW, T * 0.92, S * 1.06, 0.82);
    return x0 + S + DW + sb;
  });

  function EF(G, p, isE) {
    const { S, T, O, H, sb, w, bar, sw, sv } = p, x0 = sb + O, EW = 330 + 70 * w;
    G.add(R(x0, 0, x0 + S, H));
    P.slabT(G, x0 - O, x0 + S, H, T, x0 + S / 2);
    G.add(R(x0, H - T, x0 + EW, H)); G.add(R(x0 + EW - sw, H - T - sv, x0 + EW, H));
    const ym = H * (isE ? 0.5 : 0.47), mw = EW * 0.78;
    G.add(R(x0, ym - bar / 2, x0 + mw, ym + bar / 2));
    G.add(R(x0 + mw - sw * 0.8, ym - bar / 2 - sv * 0.45, x0 + mw, ym + bar / 2 + sv * 0.45));
    if (isE) {
      const xe = x0 + EW + 10;
      G.add(R(x0 - O, 0, xe, T)); G.add(R(xe - sw, 0, xe, T + sv));
      return xe + sb;
    }
    P.slabB(G, x0 - O, x0 + S + O, 0, T);
    return x0 + EW + sb;
  }
  D('E', (G, p) => EF(G, p, true));
  D('F', (G, p) => EF(G, p, false));

  // G: the C opening, with the lower arc rising into a flat jaw and a crossbar that stops flush
  // with the bowl's outer edge (no spur, no beak)
  D('G', (G, p) => {
    const { S, H, sb, w, h, bar, o } = p, xL = sb * 0.9, W = 600 + 90 * w;
    const rx = W / 2, ry = H / 2 + o, cx = xL + rx, cy = H / 2, sv = S * 1.04, ym = cy + bar * 0.15;
    G.add(P.sub(P.ring(cx, cy, rx, ry, rx - sv, ry - h), [cx + rx * 0.2, ym, cx + rx + 5, cy + ry * 0.36]));
    const xm = cx + P.xAt(rx, ry, ym - cy);
    G.add(R(cx + rx * 0.12, ym - bar, xm, ym));
    G.slit(cx, H + o);
    return cx + rx + sb * 0.85;
  });

  D('H', (G, p) => {
    const { S, T, O, H, sb, w, bar } = p, x0 = sb + O, x2 = x0 + S + 330 + 50 * w;
    for (const x of [x0, x2]) { G.add(R(x, 0, x + S, H)); P.slabT(G, x - O, x + S + O, H, T, x + S / 2); P.slabB(G, x - O, x + S + O, 0, T); }
    G.add(R(x0 + S - 1, H * 0.5 - bar / 2, x2 + 1, H * 0.5 + bar / 2));
    return x2 + S + O + sb;
  });

  D('I', (G, p) => {
    const { S, T, O, H, sb } = p, x0 = sb + O;
    G.add(R(x0, 0, x0 + S, H)); P.slabT(G, x0 - O, x0 + S + O, H, T, x0 + S / 2); P.slabB(G, x0 - O, x0 + S + O, 0, T);
    return x0 + S + O + sb;
  });

  // J: stem with a top slab, turning into a hook that ends in a clean horizontal cut
  D('J', (G, p) => {
    const { S, T, O, H, sb, w, h, o } = p, rxo = 170 + 40 * w, cy = 230, ry = cy + o;
    const xc = sb * 0.8 + rxo, xj = xc + rxo - S;
    G.add(R(xj, cy - 1, xj + S, H));
    // lower half of the ring = the hook; its left end is cut flat a little above the bowl's centre
    G.add(P.clip(P.ring(xc, cy, rxo, ry, rxo - S, ry - h), 1, cy, false));
    P.slabT(G, xj - O * 1.1, xj + S + O * 0.8, H, T, xj + S / 2);
    return xj + S + O * 0.8 + sb;
  });

  D('K', (G, p) => {
    const { S, T, O, H, sb, w } = p, x0 = sb + O;
    G.add(R(x0, 0, x0 + S, H));
    P.slabT(G, x0 - O, x0 + S + O * 0.6, H, T, x0 + S / 2); P.slabB(G, x0 - O, x0 + S + O * 0.6, 0, T);
    return P.Kform(G, x0 + S, { top: H, S, T, O, W: 300 + 50 * w }) + sb;
  });

  D('L', (G, p) => {
    const { S, T, O, H, sb, w, sw, sv } = p, x0 = sb + O, xe = x0 + 360 + 60 * w;
    G.add(R(x0, 0, x0 + S, H)); P.slabT(G, x0 - O, x0 + S + O, H, T, x0 + S / 2);
    G.add(R(x0 - O, 0, xe, T)); G.add(R(xe - sw, 0, xe, T + sv * 1.1));
    return xe + sb;
  });

  D('M', (G, p) => {
    const { S, T, O, H, sb, w } = p, x0 = sb + O, Sm = S * 0.82, x2 = x0 + Sm + 440 + 70 * w;
    const xm = (x0 + x2 + Sm) / 2, Dw = S * 1.3, Dw2 = S * 0.88;           // diagonals slimmed to match the stems' colour
    G.add(R(x0, 0, x0 + Sm, H)); G.add(R(x2, 0, x2 + Sm, H));
    G.add(Y([[x0, H], [x0 + Dw, H], [xm + Dw * 0.42, 0], [xm - Dw * 0.42, 0]]));
    G.add(Y([[x2 + Sm - Dw2, H], [x2 + Sm, H], [xm + Dw2 * 0.4, 0], [xm - Dw2 * 0.4, 0]]));
    P.slabT(G, x0 - O, x0 + Sm, H, T, x0 + Sm / 2); P.slabT(G, x2, x2 + Sm + O, H, T, x2 + Sm / 2);
    P.slabB(G, x0 - O, x0 + Sm + O * 0.8, 0, T); P.slabB(G, x2 - O * 0.8, x2 + Sm + O, 0, T);
    return x2 + Sm + O + sb;
  });

  D('N', (G, p) => {
    const { S, T, O, H, sb, w } = p, x0 = sb + O, S2 = S * 0.92, x2 = x0 + S + 320 + 60 * w, Dw = S * 1.3;
    G.add(R(x0, 0, x0 + S, H)); G.add(R(x2, 0, x2 + S2, H));
    G.add(Y([[x0, H], [x0 + Dw, H], [x2 + S2, 0], [x2 + S2 - Dw, 0]]));
    P.slabT(G, x0 - O, x0 + S, H, T, x0 + S / 2);
    P.slabT(G, x2 - O * 1.1, x2 + S2 + O * 1.1, H, T, x2 + S2 / 2);
    P.slabB(G, x0 - O, x0 + S + O * 1.1, 0, T);
    return x2 + S2 + O * 1.1 + sb;
  });

  D('O', (G, p) => P.Oform(G, p.sb * 0.85, p.H, 620 + 70 * p.w, p.S * 1.06, p.h, p.o) + p.sb * 0.85);

  function PR(G, p, isR) {
    const { S, T, O, H, sb, w } = p, x0 = sb + O, PW = 330 + 70 * w, y0 = H * (isR ? 0.4 : 0.36), th = T * 0.92;
    G.add(R(x0, 0, x0 + S, H));
    P.slabT(G, x0 - O, x0 + S, H, T, x0 + S / 2); P.slabB(G, x0 - O, x0 + S + O, 0, T);
    P.bowl(G, x0, y0, H, x0 + S + PW, th, S * 1.04, 1.0);
    if (!isR) return x0 + S + PW + sb;
    const xR = x0 + S + PW + 40, lw = S * 1.12, yt = y0 + th * 0.6, xs = x0 + S + PW * 0.22;
    G.add(Y([[xs, yt], [xs + lw, yt], [xR, 0], [xR - lw * 0.95, 0]]));
    P.slabB(G, xR - lw - O * 0.4, xR + O * 0.7, 0, T);
    return xR + O * 0.7 + sb;
  }
  D('P', (G, p) => PR(G, p, false));
  D('R', (G, p) => PR(G, p, true));

  // Q: exactly the O (same bowl, same crown slit) plus one straight tail of stem weight,
  // crossing the bowl at the lower right and cut flat below the baseline
  D('Q', (G, p) => {
    const { S, H, sb, w } = p, xL = sb * 0.85, W = 620 + 70 * w, rx = W / 2, cx = xL + rx;
    const adv = P.Oform(G, xL, H, W, S * 1.06, p.h, p.o) + sb * 0.85;
    // the tail's top edge is buried inside the bowl's stroke, so it reads as one stroke growing out of the bowl
    const sv = S * 1.06, ry = H / 2 + p.o, cy = H / 2, rxi = rx - sv, ryi = ry - p.h, tw = S * 0.95;
    const x0 = cx + rx * 0.18, yIn = cy - ryi * Math.pow(Math.max(0, 1 - Math.pow((x0 - cx) / rxi, P.E)), 1 / P.E);
    const y0 = yIn - 6, y1 = -150, x1 = cx + rx * 0.86;
    G.add(Y([[x0, y0], [x0 + tw, y0], [x1 + tw / 2, y1], [x1 - tw / 2, y1]]));
    return Math.max(adv, x1 + tw / 2 + sb * 0.5);
  });

  D('S', (G, p) => P.Sform(G, p.sb * 0.9, p.H, 520 + 80 * p.w, p.S * 0.98, p.h, p.T, p.o) + p.sb * 0.9);

  D('T', (G, p) => {
    const { S, T, O, H, sb, w, sw, sv } = p, xL = sb * 0.8, TW = 560 + 80 * w, cx = xL + TW / 2;
    G.add(R(xL, H - T, xL + TW, H));
    G.add(R(xL, H - T - sv, xL + sw, H)); G.add(R(xL + TW - sw, H - T - sv, xL + TW, H));
    G.add(R(cx - S / 2, 0, cx + S / 2, H)); P.slabB(G, cx - S / 2 - O, cx + S / 2 + O, 0, T);
    G.slit(cx, H, T * 0.56);
    return xL + TW + sb * 0.8;
  });

  D('U', (G, p) => {
    const { S, T, O, H, sb, w, h, o } = p, x0 = sb + O, Sr = S * 0.9, x2 = x0 + S + 320 + 50 * w;
    const rx = (x2 + Sr - x0) / 2, cx = x0 + rx, cy = H * 0.36, ry = cy + o;
    G.add(R(x0, cy - 1, x0 + S, H)); G.add(R(x2, 0, x2 + Sr, H));
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - S, ry - h), 1, cy, false));
    P.slabT(G, x0 - O, x0 + S + O, H, T, x0 + S / 2); P.slabT(G, x2 - O, x2 + Sr + O * 0.8, H, T, x2 + Sr / 2);
    P.slabB(G, x2, x2 + Sr + O * 0.8, 0, T);
    return x2 + Sr + O * 0.8 + sb;
  });

  D('V', (G, p) => P.Vform(G, { x: p.sb + p.O * 0.8, top: p.H, S: p.S, T: p.T, O: p.O, W: 600 + 90 * p.w }).right + p.sb);
  D('W', (G, p) => P.Wform(G, { x: p.sb + p.O * 0.6, top: p.H, S: p.S, T: p.T, O: p.O, W: 880 + 110 * p.w }) + p.sb);
  D('X', (G, p) => P.Xform(G, { x: p.sb + p.O * 0.7, top: p.H, S: p.S, T: p.T, O: p.O, W: 580 + 90 * p.w }) + p.sb);

  D('Y', (G, p) => {
    const { S, T, O, H, sb, w } = p, xL = sb + O * 0.7, xR = xL + 600 + 90 * w, cx = (xL + xR) / 2, yj = H * 0.42;
    const tk = S * 1.18, tn = S * 0.72;
    G.add(R(cx - S / 2, 0, cx + S / 2, yj + 5));
    G.add(Y([[xL, H], [xL + tk, H], [cx + S / 2, yj], [cx - S / 2, yj]]));
    G.add(Y([[xR - tn, H], [xR, H], [cx + S / 2, yj], [cx + S / 2 - tn, yj]]));
    P.slabT(G, xL - O * 0.7, xL + tk + O * 0.5, H, T, xL + tk / 2);
    P.slabT(G, xR - tn - O * 0.5, xR + O * 0.7, H, T, xR - tn / 2);
    P.slabB(G, cx - S / 2 - O, cx + S / 2 + O, 0, T);
    return xR + O * 0.7 + sb;
  });

  D('Z', (G, p) => P.Zform(G, { x: p.sb * 0.9, top: p.H, S: p.S, T: p.T, W: 520 + 80 * p.w }) + p.sb * 0.9);
})();
