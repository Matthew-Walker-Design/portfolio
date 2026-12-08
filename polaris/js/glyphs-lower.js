/* Polaris — lowercase. Same slit rule: slits sit on x-height and ascender tops. */
(function () {
  const P = window.Polaris, D = P.def, R = P.rect, Y = P.poly;

  // shared bowl for b d g p q (o-like ring that a stem overlaps)
  const bowlRing = (G, p, xL, W) => {
    const rx = W / 2, ry = p.X / 2 + p.ol, cx = xL + rx;
    G.add(P.ring(cx, p.X / 2, rx, ry, rx - p.s * 1.02, ry - p.hl));
    return { cx, rx };
  };

  D('a', (G, p) => {
    const { s, t, Ol, X, sb, w, hl, ol } = p, xL = sb * 0.9, W = 430 + 60 * w, xs = xL + W - s;
    const hl0 = xL + W * 0.06, hrx = (xs + s - hl0) / 2, hcx = hl0 + hrx, hry = X * 0.36, hcy = X + ol - hry;
    G.add(P.clip(P.ring(hcx, hcy, hrx, hry, hrx - s, hry - hl), 1, hcy, true));
    G.add(R(hl0, hcy - t * 0.8, hl0 + s * 0.85, hcy + 2));
    G.add(R(xs, 0, xs + s, hcy + 1));
    const top = X * 0.6, bry = (top + ol) / 2, brx = (xs + s * 0.5 - xL) / 2;
    G.add(P.ring(xL + brx, -ol + bry, brx, bry, brx - s * 0.95, bry - hl));
    P.slabB(G, xs, xs + s + Ol * 0.9, 0, t);
    G.slit(hcx, X + ol, hl * 0.5);
    return xs + s + Ol * 0.9 + sb * 0.8;
  });

  D('b', (G, p) => {
    const { s, t, Ol, A, sb, w } = p, x0 = sb + Ol;
    G.add(R(x0, 0, x0 + s, A)); P.slabT(G, x0 - Ol, x0 + s, A, t, x0 + s / 2);
    G.add(R(x0 - Ol * 0.5, 0, x0 + s, t * 0.9));
    const b = bowlRing(G, p, x0 + s * 0.15, 400 + 60 * w);
    return b.cx + b.rx + sb * 0.85;
  });

  D('c', (G, p) => P.Cform(G, p.sb * 0.85, p.X, 400 + 60 * p.w, p.s * 1.02, p.hl, p.t, p.ol) + p.sb * 0.8);

  const dq = (G, p, isQ) => {
    const { s, t, Ol, X, A, D: De, sb, w } = p, b = bowlRing(G, p, sb * 0.85, 400 + 60 * w), xs = b.cx + b.rx - s * 1.15;
    if (isQ) {
      G.add(R(xs, De, xs + s, X)); P.slabT(G, xs, xs + s + Ol, X, t, xs + s / 2); P.slabB(G, xs - Ol, xs + s + Ol, De, t);
    } else {
      G.add(R(xs, 0, xs + s, A)); P.slabT(G, xs - Ol, xs + s, A, t, xs + s / 2); P.slabB(G, xs, xs + s + Ol, 0, t);
    }
    return xs + s + Ol + sb;
  };
  D('d', (G, p) => dq(G, p, false));
  D('q', (G, p) => dq(G, p, true));

  D('e', (G, p) => {
    const { s, X, sb, w, hl, ol } = p, xL = sb * 0.85, W = 420 + 60 * w, rx = W / 2, ry = X / 2 + ol, cx = xL + rx;
    const yb = X * 0.46;
    G.add(P.sub(P.ring(cx, X / 2, rx, ry, rx - s * 1.02, ry - hl), [cx + rx * 0.1, X * 0.24, cx + rx + 5, yb]));
    G.add(R(cx - rx + s * 0.5, yb, cx + rx - s * 0.5, yb + p.barl * 0.95));
    G.slit(cx, X + ol, hl * 0.5);
    return xL + W + sb * 0.8;
  });

  D('f', (G, p) => {
    const { s, t, Ol, X, A, sb, w, hl, ol } = p, x0 = sb + Ol, rx = 120 + 20 * w, ry = 140, cx = x0 + rx, cy = A + ol - ry;
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - s, ry - hl), 1, cy, true));
    const xo = cx + rx; G.add(R(xo - s * 0.85, cy - t * 0.7, xo, cy + 2));
    G.add(R(x0, 0, x0 + s, cy + 1));
    G.add(R(x0 - Ol, X - t, x0 + s + Ol * 1.15, X));
    P.slabB(G, x0 - Ol, x0 + s + Ol, 0, t);
    G.slit(cx, A + ol, hl * 0.5);
    return Math.max(xo, x0 + s + Ol * 1.15) + sb * 0.6;
  });

  D('g', (G, p) => {
    const { s, t, Ol, X, D: De, sb, w, hl } = p, xL = sb * 0.85, W = 420 + 60 * w;
    const b = bowlRing(G, p, xL, W), xs = b.cx + b.rx - s * 1.15;
    const cyh = -60, ryh = cyh - (De + 15), hl0 = xL + W * 0.12, rxh = (xs + s - hl0) / 2, cxh = hl0 + rxh;
    G.add(R(xs, cyh - 1, xs + s, X)); P.slabT(G, xs, xs + s + Ol, X, t, xs + s / 2);
    G.add(P.clip(P.ring(cxh, cyh, rxh, ryh, rxh - s, ryh - hl), 1, cyh, false));
    G.add(R(hl0, cyh - 2, hl0 + s * 0.85, cyh + t * 0.6));
    return xs + s + Ol + sb * 0.8;
  });

  const nh = (G, p, top) => {
    const { s, t, Ol, X, sb, w, hl, ol } = p, x0 = sb + Ol, x2 = x0 + s + 200 + 30 * w;
    G.add(R(x0, 0, x0 + s, top)); P.slabT(G, x0 - Ol, x0 + s, top, t, x0 + s / 2);
    P.slabB(G, x0 - Ol, x0 + s + Ol, 0, t);
    P.arch(G, x0, x2, X, s, hl, ol); P.slabB(G, x2 - Ol, x2 + s + Ol, 0, t);
    return x2 + s + Ol + sb;
  };
  D('n', (G, p) => nh(G, p, p.X));
  D('h', (G, p) => nh(G, p, p.A));

  D('m', (G, p) => {
    const { s, t, Ol, X, sb, w, hl, ol } = p, x0 = sb + Ol, c = 170 + 20 * w, x2 = x0 + s + c, x3 = x2 + s + c;
    G.add(R(x0, 0, x0 + s, X)); P.slabT(G, x0 - Ol, x0 + s, X, t, x0 + s / 2);
    P.arch(G, x0, x2, X, s, hl, ol); P.arch(G, x2, x3, X, s, hl, ol);
    P.slabB(G, x0 - Ol, x0 + s + Ol, 0, t); P.slabB(G, x2 - Ol, x2 + s + Ol, 0, t); P.slabB(G, x3 - Ol, x3 + s + Ol, 0, t);
    return x3 + s + Ol + sb;
  });

  const dot = (G, p, cx) => { const r = p.s * 0.62; G.add(P.disc(cx, p.X + 120 + r, r, r)); };
  D('i', (G, p) => {
    const { s, t, Ol, X, sb } = p, x0 = sb + Ol;
    G.add(R(x0, 0, x0 + s, X)); P.slabT(G, x0 - Ol, x0 + s, X, t, x0 + s / 2); P.slabB(G, x0 - Ol, x0 + s + Ol, 0, t);
    dot(G, p, x0 + s / 2);
    return x0 + s + Ol + sb;
  });
  D('j', (G, p) => {
    const { s, t, Ol, X, D: De, sb, w, hl } = p, rxh = 150 + 20 * w, cyh = -40, ryh = cyh - (De + 10);
    const xs = Math.max(sb * 0.6 + 2 * rxh - s, sb + Ol), cxh = xs + s - rxh;
    G.add(R(xs, cyh - 1, xs + s, X)); P.slabT(G, xs - Ol, xs + s, X, t, xs + s / 2);
    G.add(P.clip(P.ring(cxh, cyh, rxh, ryh, rxh - s, ryh - hl), 1, cyh, false));
    G.add(R(cxh - rxh, cyh - 2, cxh - rxh + s * 0.85, cyh + t * 0.6));
    dot(G, p, xs + s / 2);
    return xs + s + sb;
  });

  D('k', (G, p) => {
    const { s, t, Ol, X, A, sb, w } = p, x0 = sb + Ol;
    G.add(R(x0, 0, x0 + s, A)); P.slabT(G, x0 - Ol, x0 + s, A, t, x0 + s / 2);
    P.slabB(G, x0 - Ol, x0 + s + Ol * 0.6, 0, t);
    return P.Kform(G, x0 + s, { top: X, S: s, T: t, O: Ol, W: 220 + 40 * w }) + sb;
  });

  D('l', (G, p) => {
    const { s, t, Ol, A, sb } = p, x0 = sb + Ol;
    G.add(R(x0, 0, x0 + s, A)); P.slabT(G, x0 - Ol, x0 + s, A, t, x0 + s / 2); P.slabB(G, x0 - Ol, x0 + s + Ol, 0, t);
    return x0 + s + Ol + sb;
  });

  D('o', (G, p) => P.Oform(G, p.sb * 0.85, p.X, 440 + 60 * p.w, p.s * 1.04, p.hl, p.ol) + p.sb * 0.85);

  D('p', (G, p) => {
    const { s, t, Ol, X, D: De, sb, w } = p, x0 = sb + Ol;
    G.add(R(x0, De, x0 + s, X)); P.slabT(G, x0 - Ol, x0 + s, X, t, x0 + s / 2); P.slabB(G, x0 - Ol, x0 + s + Ol, De, t);
    const b = bowlRing(G, p, x0 + s * 0.15, 400 + 60 * w);
    return b.cx + b.rx + sb * 0.85;
  });

  D('r', (G, p) => {
    const { s, t, Ol, X, sb, w, hl, ol } = p, x0 = sb + Ol, rx = 125 + 25 * w, ry = rx * 0.9, cx = x0 + rx, cy = X + ol - ry;
    G.add(R(x0, 0, x0 + s, X)); P.slabT(G, x0 - Ol, x0 + s, X, t, x0 + s / 2); P.slabB(G, x0 - Ol, x0 + s + Ol * 1.2, 0, t);
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - s, ry - hl), 1, cy, true));
    const xo = cx + rx; G.add(R(xo - s * 0.8, cy - t * 0.75, xo, cy + 2));
    return Math.max(xo, x0 + s + Ol * 1.2) + sb * 0.7;
  });

  D('s', (G, p) => P.Sform(G, p.sb * 0.85, p.X, 360 + 60 * p.w, p.s * 0.98, p.hl, p.t, p.ol) + p.sb * 0.85);

  D('t', (G, p) => {
    const { s, t, Ol, X, sb, w, hl, ol } = p, x0 = sb + Ol * 0.8, rx = 130 + 20 * w, cy = 150, ry = cy + ol, cx = x0 + rx;
    G.add(R(x0, cy - 1, x0 + s, X + 150)); G.slit(x0 + s / 2, X + 150, t * 0.56);
    G.add(R(x0 - Ol, X - t, x0 + s + Ol * 1.3, X));
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - s, ry - hl), 1, cy, false));
    const xo = cx + rx; G.add(R(xo - s * 0.8, cy - 2, xo, cy + t * 0.7));
    return Math.max(xo, x0 + s + Ol * 1.3) + sb * 0.7;
  });

  D('u', (G, p) => {
    const { s, t, Ol, X, sb, w, hl, ol } = p, x0 = sb + Ol, x2 = x0 + s + 200 + 30 * w;
    const rx = (x2 + s - x0) / 2, cx = x0 + rx, ry = Math.min(rx * 0.92, X * 0.5), cy = ry - ol;
    G.add(R(x0, cy - 1, x0 + s, X)); G.add(R(x2, 0, x2 + s, X));
    G.add(P.clip(P.ring(cx, cy, rx, ry, rx - s, ry - hl), 1, cy, false));
    P.slabT(G, x0 - Ol, x0 + s, X, t, x0 + s / 2); P.slabT(G, x2 - Ol, x2 + s, X, t, x2 + s / 2);
    P.slabB(G, x2, x2 + s + Ol, 0, t);
    return x2 + s + Ol + sb;
  });

  const lq = (p, W) => ({ x: p.sb + p.Ol * 0.8, top: p.X, S: p.s, T: p.t, O: p.Ol, W });
  D('v', (G, p) => P.Vform(G, lq(p, 420 + 70 * p.w)).right + p.sb);
  D('w', (G, p) => P.Wform(G, lq(p, 640 + 90 * p.w)) + p.sb);
  D('x', (G, p) => P.Xform(G, lq(p, 420 + 70 * p.w)) + p.sb);
  D('z', (G, p) => P.Zform(G, { x: p.sb * 0.9, top: p.X, S: p.s, T: p.t, W: 380 + 60 * p.w }) + p.sb * 0.9);

  D('y', (G, p) => {
    const q = lq(p, 430 + 70 * p.w), De = p.D;
    const v = P.Vform(G, q, true);
    const rw = v.rw, xa = v.xR - rw / 2, xb = v.cx + v.bw / 4, xT = xb + ((xb - xa) * -De) / p.X;
    G.add(Y([[v.xR - rw, p.X], [v.xR, p.X], [xT + rw / 2, De], [xT - rw / 2, De]]));
    P.slabB(G, xT - rw / 2 - p.Ol, xT + rw / 2 + p.Ol * 0.4, De, p.t);
    return v.right + p.sb;
  });
})();
