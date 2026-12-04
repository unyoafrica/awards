// Qart "Na Your Year" lyric video engine.
// Flat colour cards, letter-by-letter pop typography, puffy 3D hero words,
// liquid blob / wave wipes, confetti dashes, brush swooshes.
// renderAt(t) is a pure function of time, so the same code drives the live
// preview (synced to <audio>) and the frame-by-frame MP4 export.

(function () {
  const W = 1920, H = 1080;
  // Qart brand palette (Brand Guidelines V1.1)
  const COL = {
    green: '#0D7D59', yellow: '#FBD46B', cream: '#FEFBF6',
    dark: '#031912', brown: '#2B1B00', tan: '#6C5427',
    mint: '#3FB489', // lighter tint of Qart Green, used only for small accents
  };
  const LIGHT = { cream: 1, yellow: 1 };
  // puffy 3D material per background: face colour + extrusion colours
  const PUFFY = {
    cream:  { face: ['#FFFFFF', '#FEFBF6', '#EDE4D3'], side: [226, 205, 170], tint: [0, 0, 0] },
    yellow: { face: ['#FFE59A', '#FBD46B', '#E9B947'], side: [196, 150, 52], tint: [0, 0, 0] },
    green:  { face: ['#1FA172', '#0D7D59', '#0A6447'], side: [5, 70, 48], tint: [0, 0, 0] },
  };
  const LYR = "'Nunito', sans-serif";
  const PUF = "'Fredoka', 'Nunito', sans-serif";

  // ---------- helpers ----------
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, a, d) => clamp((t - a) / d);
  const eOutCubic = p => 1 - Math.pow(1 - p, 3);
  const eInOutCubic = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const eOutBack = (p, s = 2.2) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
  const eOutElastic = p => p === 0 ? 0 : p === 1 ? 1 :
    Math.pow(2, -10 * p) * Math.sin((p * 10 - .75) * (2 * Math.PI) / 3) + 1;
  function rng(seed) {
    let s = (seed * 9301 + 49297) % 233280 || 1;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  const rr = (r, a, b) => a + (b - a) * r();

  let ctx, cards = [];

  // ---------- layout ----------
  function font(size, weight, fam) { return `${weight} ${size}px ${fam}`; }

  function layoutRow(row) {
    ctx.font = font(row.sz, row.wt || 900, row.fam || LYR);
    const glyphs = [];
    const words = row.tx.split(' ');
    let x = 0;
    const space = ctx.measureText(' ').width;
    words.forEach((raw, wi) => {
      const emph = /^\*.*\*[!?,.]*$/.test(raw);
      const w = raw.replace(/\*/g, '');
      const scale = emph ? (row.emph || 1.28) : 1;
      ctx.font = font(row.sz * scale, row.wt || 900, row.fam || LYR);
      let acc = 0;
      for (let i = 0; i < w.length; i++) {
        const pre = ctx.measureText(w.slice(0, i)).width;
        const cw = ctx.measureText(w[i]).width;
        glyphs.push({ ch: w[i], x: x + pre, w: cw, word: wi, scale, emph });
        acc = pre + cw;
      }
      x += ctx.measureText(w).width + space * (scale > 1 ? 1.1 : 1);
    });
    row.width = x - space;
    row.glyphs = glyphs;
    row.nWords = words.length;
    row.words = words.map(w => w.replace(/\*/g, ''));
  }

  function prepCard(c, i) {
    c.r = rng(i * 131 + 7);
    c.dur = c.e - c.t;
    if (c.type === 'hero' || c.type === 'count' || c.type === 'logo') {
      c.parts = [];
      const w = c.wtimes;
      if (w) {
        const rel = k => w[Math.min(k, w.length - 1)] - c.t;
        if (c.beatW) {
          const [a, b, d] = c.beatW.map(rel);
          // spread-out pop on the first hit, wonky on the second, snap tight on the last
          c.beats = a === d ? [a, a + 0.12, a + 0.24] : [a, b, d === b ? d + 0.22 : d];
        }
        if (c.subW != null) c.subWt = w.slice(c.subW).map(x => x - c.t);
        if (c.topW != null) c.topWt = w.slice(c.topW).map(x => x - c.t);
        if (c.cW) { c.cAt = rel(c.cW[0]); c.cDur = Math.max(0.45, rel(c.cW[1]) - rel(c.cW[0]) + 0.25); }
        if (c.type === 'hero') c.heroWt = w.map(x => x - c.t);
      }
      return;
    }
    c.rows.forEach(layoutRow);
    // word timing across all rows
    const all = [];
    c.rows.forEach((row, ri) => row.words.forEach((w, wi) => all.push({ ri, wi, len: w.length + 2 })));
    const span = c.span != null ? c.span : Math.min(c.dur * 0.82, 0.42 * all.length + 0.4);
    const tot = all.reduce((a, b) => a + b.len, 0);
    let acc = 0;
    all.forEach((w, k) => {
      w.at = c.wtimes ? c.wtimes[Math.min(k, c.wtimes.length - 1)] : c.wt ? c.wt[k] : c.t + 0.04 + span * (acc / tot);
      acc += w.len;
    });
    c.rows.forEach((row, ri) => {
      row.wordAt = row.words.map((_, wi) => all.find(a => a.ri === ri && a.wi === wi).at);
      let lastWord = -1, k = 0;
      row.glyphs.forEach(g => {
        if (g.word !== lastWord) { k = 0; lastWord = g.word; }
        const wlen = row.words[g.word].length;
        const nextAt = row.wordAt[g.word + 1] != null ? row.wordAt[g.word + 1] : row.wordAt[g.word] + 0.4;
        const stag = c.lstag || clamp((nextAt - row.wordAt[g.word]) * 0.75 / Math.max(wlen, 1), 0.012, 0.035);
        g.at = row.wordAt[g.word] + k * stag;
        k++;
        g.rot0 = rr(c.r, -28, 28);
        g.dy0 = rr(c.r, 0.25, 0.7);
        g.dx0 = rr(c.r, -0.2, 0.2);
        g.s0 = rr(c.r, 1.4, 2.0);
        g.jit = rr(c.r, 0, Math.PI * 2);
      });
    });
    c.textEnd = Math.max(...all.map(a => a.at)) + 0.4;
    // fx particles
    c.parts = [];
    const fx = c.fx || [];
    if (fx.includes('confetti')) {
      const cols = LIGHT[c.bg] ? [COL.green, COL.tan, COL.mint, COL.brown] : [COL.yellow, COL.cream, COL.mint, COL.yellow];
      for (let k = 0; k < 16; k++) {
        const ang = rr(c.r, -0.65, -0.35) + (c.r() < .5 ? 0 : Math.PI);
        c.parts.push({
          kind: 'dash', x: rr(c.r, 120, W - 120), y: rr(c.r, 120, H - 120),
          ang, len: rr(c.r, 50, 130), at: c.t + rr(c.r, 0, Math.min(1.6, c.dur * .7)),
          life: rr(c.r, 0.7, 1.2), sp: rr(c.r, 120, 260), col: cols[k % cols.length], th: rr(c.r, 7, 11),
        });
      }
    }
    if (fx.includes('bubbles')) {
      for (let k = 0; k < 14; k++) c.parts.push({
        kind: 'bub', x: rr(c.r, 80, W - 80), y: rr(c.r, H * .5, H + 60), rad: rr(c.r, 6, 18),
        at: c.t + rr(c.r, 0, c.dur * .6), life: rr(c.r, 1.2, 2.2), sp: rr(c.r, 60, 160),
      });
    }
    if (fx.includes('sparkle')) {
      for (let k = 0; k < 12; k++) c.parts.push({
        kind: 'star', x: rr(c.r, 160, W - 160), y: rr(c.r, 140, H - 140), rad: rr(c.r, 14, 34),
        at: c.t + rr(c.r, 0.1, c.dur * .8), life: rr(c.r, 0.6, 1.0),
        col: LIGHT[c.bg] ? COL.green : COL.yellow,
      });
    }
  }

  // ---------- drawing primitives ----------
  function bgFill(name) { ctx.fillStyle = COL[name] || name; ctx.fillRect(0, 0, W, H); }

  function rowColor(c, ri, row) {
    if (row.col) return COL[row.col] || row.col;
    if (c.bg === 'cream') return ri === c.rows.length - 1 && c.rows.length > 1 ? COL.green : COL.dark;
    if (c.bg === 'yellow') return ri === c.rows.length - 1 && c.rows.length > 1 ? COL.green : COL.brown;
    return COL.cream;
  }
  function emphColor(c, base) {
    if (c.emCol) return COL[c.emCol] || c.emCol;
    if (c.bg === 'cream') return COL.green;
    if (c.bg === 'yellow') return COL.brown;
    if (c.bg === 'green') return COL.yellow;
    return COL.yellow; // dark / brown
  }
  function puffyFor(c) { return PUFFY[c.puffy || (c.bg === 'yellow' ? 'green' : c.bg === 'cream' ? 'green' : 'yellow')]; }

  function drawTextCard(c, t) {
    const lt = t - c.t;
    const rows = c.rows;
    const gap = c.gap != null ? c.gap : 0.18;
    const heights = rows.map(r => r.sz * (r.glyphs.some(g => g.emph) ? (r.emph || 1.28) : 1));
    const total = heights.reduce((a, b) => a + b, 0) + gap * rows[0].sz * (rows.length - 1);
    let y = H / 2 - total / 2 + (c.oy || 0);
    const drift = 1 + 0.035 * clamp(lt / Math.max(c.dur, 0.1));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate((c.tilt || 0) * Math.PI / 180);
    ctx.scale(drift, drift);
    ctx.translate(-W / 2, -H / 2);
    const rowBoxes = [];
    rows.forEach((row, ri) => {
      const hgt = heights[ri];
      const baseY = y + hgt * 0.78;
      const align = row.align || c.align || 'center';
      let x0 = align === 'left' ? (c.ox || 260) : (W - row.width) / 2 + (row.dx || 0);
      rowBoxes.push({ x0, baseY, w: row.width, h: hgt });
      const color = rowColor(c, ri, row);
      row.glyphs.forEach(g => {
        const p = (t - g.at) / (c.gdur || 0.38);
        if (p <= 0) return;
        const q = clamp(p);
        const sz = row.sz * g.scale;
        let gx = x0 + g.x + g.w / 2, gy = baseY;
        // baseline wave / arc (like "You can recharge for airtime")
        if (row.wave) {
          const u = (g.x + g.w / 2) / row.width;
          gy += Math.sin(u * Math.PI * (row.waveF || 1.4) + (row.waveP || 0)) * row.wave;
        }
        if (row.arc) {
          const u = (g.x + g.w / 2) / row.width - 0.5;
          gy -= row.arc * u;
        }
        let rot = 0, sc = 1, alpha = 1, dx = 0, dy = 0, blur = 0;
        const st = row.st || c.st || 'pop';
        if (st === 'pop') {
          sc = eOutBack(q, 2.6);
          rot = g.rot0 * (1 - eOutCubic(q)) * Math.PI / 180;
          dy = g.dy0 * sz * (1 - eOutCubic(q));
          alpha = clamp(p * 4);
        } else if (st === 'drop') {
          const e = eOutElastic(q);
          dy = -sz * 0.9 * (1 - e);
          rot = g.rot0 * 0.6 * (1 - e) * Math.PI / 180;
          alpha = clamp(p * 5);
        } else if (st === 'slide') {
          const e = eOutCubic(q);
          dx = sz * 1.6 * (1 - e);
          blur = (1 - e);
          alpha = clamp(p * 3);
        } else if (st === 'scatter') {
          const e = eOutBack(q, 1.6);
          sc = lerp(g.s0, 1, e);
          rot = g.rot0 * 1.3 * (1 - e) * Math.PI / 180;
          dy = -g.dy0 * sz * 0.6 * (1 - e);
          dx = g.dx0 * sz * (1 - e);
          alpha = clamp(p * 4);
        } else if (st === 'grow') {
          sc = eOutElastic(q);
          alpha = clamp(p * 6);
        }
        // tiny idle wobble on emphasised words
        if (g.emph && q >= 1) rot += Math.sin(t * 6 + g.jit) * 0.04;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = font(sz, row.wt || 900, row.fam || LYR);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        if (blur > 0.02) {
          for (let k = 3; k >= 1; k--) {
            ctx.globalAlpha = alpha * 0.18 * blur;
            ctx.fillStyle = color;
            ctx.fillText(g.ch, gx + dx + k * sz * 0.35 * blur, gy + dy);
          }
          ctx.globalAlpha = alpha;
        }
        ctx.translate(gx + dx, gy + dy - sz * 0.32);
        ctx.rotate(rot);
        ctx.scale(sc, sc);
        if (row.puffy) {
          drawPuffyGlyph(g.ch, 0, sz * 0.32, sz, puffyFor(c), row.fam ? row.fam : LYR, row.wt || 900);
        } else {
          if (c.shadow !== false && !LIGHT[c.bg]) {
            ctx.fillStyle = 'rgba(0,0,0,0.16)';
            ctx.fillText(g.ch, sz * 0.03, sz * 0.32 + sz * 0.05);
          }
          ctx.fillStyle = g.emph ? emphColor(c, color) : color;
          ctx.fillText(g.ch, 0, sz * 0.32);
        }
        ctx.restore();
      });
      y += hgt + gap * rows[0].sz;
    });
    // brush swoosh under last row
    if ((c.fx || []).includes('swoosh')) {
      const b = rowBoxes[rowBoxes.length - 1];
      const t0 = c.textEnd - 0.1;
      const pIn = eOutCubic(prog(t, t0, 0.35));
      const pOut = eInOutCubic(prog(t, t0 + 0.75, 0.35));
      if (pIn > 0 && pOut < 1) {
        ctx.save();
        ctx.strokeStyle = c.swCol ? (COL[c.swCol] || c.swCol) : (LIGHT[c.bg] ? COL.green : COL.yellow);
        ctx.lineCap = 'round';
        ctx.lineWidth = 16;
        const xa = b.x0 + b.w * 0.05, xb = b.x0 + b.w * 0.95;
        const yy = b.baseY + b.h * 0.3;
        const N = 40;
        ctx.beginPath();
        for (let k = 0; k <= N; k++) {
          const u = k / N;
          if (u < pOut || u > pIn) continue;
          const px = lerp(xa, xb, u);
          const py = yy + Math.sin(u * Math.PI * 1.1 + 0.4) * -18 + u * -14;
          ctx.lineWidth = 16 * Math.sin(Math.PI * clamp(u * 1.05)) + 3;
          if (k === 0 || u - 1 / N < pOut) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
    // radial burst near end of last row
    if ((c.fx || []).includes('burst')) {
      const b = rowBoxes[rowBoxes.length - 1];
      const t0 = c.textEnd - 0.2;
      const p = prog(t, t0, 0.9);
      if (p > 0 && p < 1) {
        const cx = b.x0 + b.w + 70, cy = b.baseY - b.h * 0.45;
        ctx.save();
        ctx.strokeStyle = LIGHT[c.bg] ? COL.green : COL.yellow;
        ctx.lineCap = 'round';
        ctx.lineWidth = 5;
        ctx.globalAlpha = 1 - eInOutCubic(clamp((p - 0.5) * 2));
        for (let k = 0; k < 14; k++) {
          const a = k / 14 * Math.PI * 2 + p * 1.2;
          const r1 = 40 + 50 * eOutCubic(p), r2 = r1 + 18 * (1 - p) + 6;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawParts(c, t) {
    c.parts.forEach(pt => {
      const p = (t - pt.at) / pt.life;
      if (p <= 0 || p >= 1) return;
      ctx.save();
      if (pt.kind === 'dash') {
        const d = pt.sp * p;
        const hx = pt.x + Math.cos(pt.ang) * d, hy = pt.y + Math.sin(pt.ang) * d;
        const L = pt.len * Math.sin(Math.PI * p);
        ctx.strokeStyle = pt.col; ctx.lineWidth = pt.th; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx - Math.cos(pt.ang) * L, hy - Math.sin(pt.ang) * L);
        ctx.stroke();
      } else if (pt.kind === 'bub') {
        ctx.globalAlpha = Math.sin(Math.PI * p) * 0.8;
        ctx.strokeStyle = LIGHT[c.bg] ? 'rgba(13,125,89,0.7)' : 'rgba(254,251,246,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pt.x + Math.sin(p * 6) * 10, pt.y - pt.sp * p * 2, pt.rad, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === 'star') {
        const s = pt.rad * Math.sin(Math.PI * p);
        ctx.fillStyle = pt.col;
        ctx.translate(pt.x, pt.y); ctx.rotate(p * 1.5);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2, r = k % 2 ? s * 0.25 : s;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    });
  }

  // ---------- puffy 3D glyph ----------
  function drawPuffyGlyph(ch, x, y, size, mat, fam, wt) {
    mat = mat || PUFFY.cream;
    ctx.save();
    ctx.font = font(size, wt || 700, fam || PUF);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    const depth = Math.max(4, Math.round(size * 0.06));
    const [sr, sg, sb] = mat.side;
    ctx.save();
    ctx.shadowColor = 'rgba(3,25,18,0.32)';
    ctx.shadowBlur = size * 0.12;
    ctx.shadowOffsetY = size * 0.08;
    ctx.fillStyle = `rgb(${sr},${sg},${sb})`;
    ctx.fillText(ch, x + depth * 0.3, y + depth);
    ctx.restore();
    for (let k = depth; k >= 1; k--) {
      const f = lerp(1.0, 0.8, k / depth);
      ctx.fillStyle = `rgb(${Math.round(sr * f)},${Math.round(sg * f)},${Math.round(sb * f)})`;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = size * 0.05;
      ctx.strokeText(ch, x + k * 0.3, y + k);
      ctx.fillText(ch, x + k * 0.3, y + k);
    }
    const g = ctx.createLinearGradient(0, y - size * 0.75, 0, y + size * 0.05);
    g.addColorStop(0, mat.face[0]);
    g.addColorStop(0.6, mat.face[1]);
    g.addColorStop(1, mat.face[2]);
    ctx.fillStyle = g;
    ctx.strokeStyle = g;
    ctx.lineWidth = size * 0.05;
    ctx.strokeText(ch, x, y);
    ctx.fillText(ch, x, y);
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.rect(x - size, y - size * 0.8, size * 2, size * 0.3);
    ctx.clip();
    ctx.fillText(ch, x - size * 0.01, y - size * 0.02);
    ctx.restore();
    ctx.restore();
  }

  // ---------- Qart wordmark (from the brand guide), split into 4 letters ----------
  const LOGO = { img: null, cols: [[4, 548], [612, 1155], [1220, 1768], [1833, 2313]], tints: {} };
  function logoTint(color) {
    if (LOGO.tints[color]) return LOGO.tints[color];
    const cv = document.createElement('canvas');
    cv.width = LOGO.img.width; cv.height = LOGO.img.height;
    const x = cv.getContext('2d');
    x.drawImage(LOGO.img, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = color; x.fillRect(0, 0, cv.width, cv.height);
    return (LOGO.tints[color] = cv);
  }
  // draw letter i of the wordmark centred at (0,0), height h, as an extruded 3D piece
  function drawLogoLetter(i, h, mat, flat) {
    const [a, b] = LOGO.cols[i];
    const ih = LOGO.img.height, sw = b - a;
    const k = h / ih, w = sw * k;
    if (!flat) {
      const depth = Math.max(4, Math.round(h * 0.09));
      const [sr, sg, sb] = mat.side;
      ctx.save();
      ctx.shadowColor = 'rgba(3,25,18,0.32)';
      ctx.shadowBlur = h * 0.14; ctx.shadowOffsetY = h * 0.1;
      ctx.drawImage(logoTint(`rgb(${sr},${sg},${sb})`), a, 0, sw, ih, -w / 2 + depth * 0.3, -h / 2 + depth, w, h);
      ctx.restore();
      for (let d = depth; d >= 1; d--) {
        const f = lerp(1.0, 0.8, d / depth);
        const col = `rgb(${Math.round(sr * f)},${Math.round(sg * f)},${Math.round(sb * f)})`;
        ctx.drawImage(logoTint(col), a, 0, sw, ih, -w / 2 + d * 0.3, -h / 2 + d, w, h);
      }
    }
    ctx.drawImage(logoTint(mat.face[1]), a, 0, sw, ih, -w / 2, -h / 2, w, h);
    if (!flat) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h * 0.3); ctx.clip();
      ctx.drawImage(logoTint(mat.face[0]), a, 0, sw, ih, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    return w;
  }
  function logoLetterXs(h) {
    const k = h / LOGO.img.height;
    const tot = (LOGO.cols[3][1] - LOGO.cols[0][0]) * k;
    return LOGO.cols.map(([a, b]) => ((a + b) / 2 - LOGO.cols[0][0]) * k - tot / 2);
  }

  function drawLogoHero(c, t) {
    const lt = t - c.t;
    const h = c.size || 230;
    const xs = logoLetterXs(h);
    if (!c._lr) c._lr = xs.map(() => ({ rot: rr(c.r, -30, 30), dy: rr(c.r, -0.4, 0.4), s: rr(c.r, 0.75, 1.05) }));
    const beats = c.beats || [0, 0.35, 0.7];
    const pB = eOutBack(prog(lt, beats[1], 0.32), 1.8);
    const pC = eOutElastic(prog(lt, beats[2], 0.75));
    const drift = 1 + 0.04 * clamp(lt / c.dur);
    const mat = puffyFor(c);
    ctx.save();
    ctx.translate(W / 2, H / 2 + (c.oy || 0));
    ctx.scale(drift, drift);
    xs.forEach((x, i) => {
      const pop = prog(lt, beats[0] + i * 0.06, 0.28);
      if (pop <= 0) return;
      const L = c._lr[i];
      const spread = lerp(lerp(1.9, 1.35, pB), 1.0, pC);
      const rot = lerp(lerp(L.rot * 0.4, L.rot, pB), 0, pC) * Math.PI / 180;
      const dy = lerp(lerp(0, L.dy, pB), 0, pC) * h;
      const s = lerp(lerp(0.4, L.s * 0.8, pB), 1, pC) * eOutBack(pop, 2.2);
      ctx.save();
      ctx.translate(x * spread, dy + Math.sin(t * 3 + i) * 4 * pC);
      ctx.rotate(rot);
      ctx.scale(s, s);
      drawLogoLetter(i, h, mat);
      ctx.restore();
    });
    ctx.restore();
    if (c.sub) drawSub(c, t, c.sub, H / 2 + h * 0.95 + (c.oy || 0), c.subWt ? 0 : (c.subAt != null ? c.subAt : (beats[2] + 0.25)), c.subSz || 74, c.subWt);
    if (c.top) drawSub(c, t, c.top, H / 2 - h * 0.95 + (c.oy || 0), c.topWt ? 0 : (c.topAt != null ? c.topAt : beats[0]), c.topSz || 64, c.topWt);
  }

  // Hero: puffy word assembles from spread / wonky to tight (the "*444#" move)
  function drawHero(c, t) {
    const lt = t - c.t;
    const size = c.size || 300;
    const word = c.word;
    if (!c._lay) {
      ctx.font = font(size, 700, PUF);
      const ws = [...word].map(ch => ctx.measureText(ch).width * 1.08);
      let wi = 0, ci = 0; c._wi = []; c._ci = [];
      [...word].forEach(ch => { if (ch === ' ') { wi++; ci = 0; } c._wi.push(wi); c._ci.push(ci++); });
      const tot = ws.reduce((a, b) => a + b, 0);
      let x = -tot / 2;
      c._lay = ws.map((w, i) => {
        const o = { ch: word[i], x: x + w / 2, w, rot: rr(c.r, -30, 30), dy: rr(c.r, -0.25, 0.25), s: rr(c.r, 0.75, 1.05) };
        x += w;
        return o;
      });
    }
    const beats = c.beats || [0, 0.35, 0.7];
    const pA = eOutBack(prog(lt, beats[0], 0.3), 2.2);       // appear spread out, small
    const pB = eOutBack(prog(lt, beats[1], 0.32), 1.8);      // wonky, bigger
    const pC = eOutElastic(prog(lt, beats[2], 0.75));        // snap tight
    const drift = 1 + 0.04 * clamp(lt / c.dur);
    ctx.save();
    ctx.translate(W / 2, H / 2 + (c.oy || 0) + 40);
    ctx.scale(drift, drift);
    c._lay.forEach((g, i) => {
      const spread = lerp(lerp(2.1, 1.45, pB), 1.0, pC);
      const gx = g.x * spread;
      const rot = lerp(lerp(g.rot * 0.4, g.rot, pB), 0, pC) * Math.PI / 180;
      const dy = lerp(lerp(0, g.dy, pB), 0, pC) * size;
      const s = lerp(lerp(0.38, g.s * 0.8, pB), 1, pC) * clamp(pA * 1.0, 0, 1.3);
      const pop = prog(lt, c.heroWt && c._wi ? c.heroWt[Math.min(c._wi[i], c.heroWt.length - 1)] + c._ci[i] * 0.03 : beats[0] + i * 0.05, 0.25);
      if (pop <= 0) return;
      ctx.save();
      ctx.translate(gx, dy + Math.sin(t * 3 + i) * 4 * pC);
      ctx.rotate(rot);
      ctx.scale(s * eOutBack(pop, 2), s * eOutBack(pop, 2));
      drawPuffyGlyph(g.ch, 0, size * 0.35, size, puffyFor(c));
      ctx.restore();
    });
    ctx.restore();
    if (c.sub) drawSub(c, t, c.sub, H / 2 + 40 + size * 0.42 + (c.subSz || 74) * 1.25 + (c.oy || 0), c.subAt != null ? c.subAt : (beats[2] + 0.25), c.subSz || 74, c.subWt);
    if (c.top) drawSub(c, t, c.top, H / 2 + 40 - size * 0.85 + (c.oy || 0), c.topAt != null ? c.topAt : beats[0], c.topSz || 64, c.topWt);
  }

  function drawSub(c, t, text, y, at, sz = 74, wt) {
    const lt = t - c.t;
    ctx.save();
    ctx.font = font(sz, 900, LYR);
    ctx.textAlign = 'left';
    const full = ctx.measureText(text).width;
    let x = W / 2 - full / 2;
    let wi = 0, ci = 0;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === ' ') { wi++; ci = 0; continue; }
      const pre = ctx.measureText(text.slice(0, i)).width;
      const cw = ctx.measureText(text[i]).width;
      const start = wt ? wt[Math.min(wi, wt.length - 1)] + ci * 0.025 : at + i * 0.03;
      ci++;
      const p = prog(lt, start, 0.3);
      if (p <= 0) continue;
      ctx.save();
      ctx.globalAlpha = clamp(p * 4);
      ctx.translate(x + pre + cw / 2, y - sz * 0.3 + (1 - eOutCubic(p)) * sz * 0.5);
      ctx.rotate((1 - eOutCubic(p)) * ((i * 37) % 40 - 20) * Math.PI / 180);
      const s = eOutBack(p, 2.4);
      ctx.scale(s, s);
      ctx.fillStyle = c.subCol ? (COL[c.subCol] || c.subCol) : (LIGHT[c.bg] ? COL.dark : COL.cream);
      ctx.textAlign = 'center';
      ctx.fillText(text[i], 0, sz * 0.3);
      ctx.restore();
    }
    ctx.restore();
  }

  // Count: puffy number counts up (e.g. "From one to a hundred")
  function drawCount(c, t) {
    const lt = t - c.t;
    const p = eInOutCubic(prog(lt, c.cAt || 0.3, c.cDur || 1.4));
    const n = Math.round(lerp(c.from, c.to, p));
    const str = (c.pre || '') + n + (c.post || '');
    const size = c.size || 300;
    const bump = 1 + 0.08 * Math.max(0, Math.sin(lt * 26)) * (p < 1 ? 1 : 0) + (p >= 1 ? 0.12 * (1 - eOutCubic(prog(lt, (c.cAt || .3) + (c.cDur || 1.4), 0.5))) : 0);
    ctx.save();
    ctx.translate(W / 2, H / 2 + 70);
    const app = eOutBack(prog(lt, 0, 0.35), 2);
    ctx.scale(app * bump, app * bump);
    ctx.font = font(size, 700, PUF);
    const ws = [...str].map(ch => ctx.measureText(ch).width * 1.06);
    const tot = ws.reduce((a, b) => a + b, 0);
    let x = -tot / 2;
    [...str].forEach((ch, i) => { drawPuffyGlyph(ch, x + ws[i] / 2, size * 0.35, size, puffyFor(c)); x += ws[i]; });
    ctx.restore();
    if (c.top) drawSub(c, t, c.top, H / 2 - size * 0.55, 0.05, c.topSz || 70, c.topWt);
    if (c.sub) drawSub(c, t, c.sub, H / 2 + 70 + size * 0.42 + (c.subSz || 70) * 1.3, (c.cAt || .3) + (c.cDur || 1.4), c.subSz || 70, c.subWt);
  }

  function drawCard(c, t) {
    bgFill(c.bg);
    if ((c.fx || []).includes('steps')) drawStepsBand(c, t);
    if (c.type === 'hero') drawHero(c, t);
    else if (c.type === 'logo') drawLogoHero(c, t);
    else if (c.type === 'count') drawCount(c, t);
    else drawTextCard(c, t);
    drawParts(c, t);
  }

  // ---------- transitions ----------
  function blobPath(cx, cy, r, t, seed) {
    ctx.beginPath();
    const N = 90;
    for (let k = 0; k <= N; k++) {
      const a = k / N * Math.PI * 2;
      const rad = r * (1 + 0.13 * Math.sin(3 * a + seed + t * 2) + 0.08 * Math.sin(5 * a - seed * 1.7) + 0.05 * Math.sin(8 * a + seed * 3));
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  }

  function wavePath(level, t, seed) {
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = level + Math.sin(x / 210 + seed + t * 3) * 50 + Math.sin(x / 90 + seed * 2) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
  }

  // The "Qart Basket": stacked, forward-leaning steps. Region to the right of
  // a stepped edge whose front sits at x = front.
  function basketPath(front, steps = 4, dir = 1) {
    const sh = H / steps, dx = 120, lean = 0.32, rad = 26;
    ctx.beginPath();
    if (dir > 0) {
      ctx.moveTo(W + 400, -10);
      for (let k = 0; k < steps; k++) {
        const y0 = k * sh, y1 = (k + 1) * sh;
        const xTop = front + (steps - 1 - k) * dx;      // upper steps sit further right
        ctx.lineTo(xTop + rad, y0);
        ctx.quadraticCurveTo(xTop, y0, xTop - rad * lean, y0 + rad);
        ctx.lineTo(xTop - (y1 - y0) * lean, y1);
      }
      ctx.lineTo(W + 400, H + 10);
    } else {
      ctx.moveTo(-400, H + 10);
      for (let k = steps - 1; k >= 0; k--) {
        const y0 = k * sh, y1 = (k + 1) * sh;
        const xTop = front - k * dx;
        ctx.lineTo(xTop - (y1 - y0) * lean, y1);
        ctx.lineTo(xTop + rad * 0, y0 + rad);
        ctx.quadraticCurveTo(xTop, y0, xTop + rad, y0);
      }
      ctx.lineTo(-400, -10);
    }
    ctx.closePath();
  }

  // decorative stepped basket band rising at the bottom of a card
  function drawStepsBand(c, t) {
    const p = eOutCubic(prog(t, c.t + 0.05, 0.6));
    if (p <= 0) return;
    const col = c.stepsCol ? (COL[c.stepsCol] || c.stepsCol) :
      ({ green: '#0A6A4B', dark: COL.green, brown: COL.tan, cream: COL.yellow, yellow: '#F2C24E' })[c.bg] || COL.green;
    ctx.save();
    ctx.fillStyle = col;
    const n = 5, sw = W / n, lean = 0.35;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let k = 0; k < n; k++) {
      const hgt = (70 + k * 38) * p;
      const x0 = k * sw, x1 = (k + 1) * sw;
      ctx.lineTo(x0, H - hgt + 30 * p);
      ctx.lineTo(x0 + hgt * lean * 0.4, H - hgt);
      ctx.lineTo(x1 - 10, H - hgt);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const TR_DUR = { blob: 0.55, wave: 0.55, cut: 0, punch: 0, slide: 0.4, circle: 0.5, basket: 0.6, basketL: 0.6 };

  function renderAt(t) {
    let idx = 0;
    for (let i = 0; i < cards.length; i++) if (cards[i].t <= t) idx = i;
    const c = cards[idx];
    const tr = c.tr || 'cut';
    const d = TR_DUR[tr] || 0;
    const lt = t - c.t;
    ctx.save();
    if (idx > 0 && d > 0 && lt < d) {
      const prev = cards[idx - 1];
      drawCard(prev, t);
      const p = eInOutCubic(clamp(lt / d));
      if (tr === 'basket' || tr === 'basketL') {
        // yellow (or green) basket leads, the new card follows right behind it
        const dir = tr === 'basket' ? 1 : -1;
        const span = W + 4 * 120 + H * 0.32 + 200;
        const lead = c.bg === 'yellow' ? COL.green : COL.yellow;
        const f1 = dir > 0 ? lerp(W + 60, W - span, p) : lerp(-60, span, p);
        const p2 = eInOutCubic(clamp((lt - 0.09) / d));
        const f2 = dir > 0 ? lerp(W + 60, W - span, p2) : lerp(-60, span, p2);
        ctx.save(); basketPath(f1, 4, dir); ctx.fillStyle = lead; ctx.fill(); ctx.restore();
        ctx.save(); basketPath(f2, 4, dir); ctx.clip(); drawCard(c, t); ctx.restore();
      } else {
        ctx.save();
        if (tr === 'blob') {
          const corner = c.from || 'br';
          const cx = corner.includes('r') ? W * 1.02 : -W * 0.02;
          const cy = corner.includes('b') ? H * 1.05 : -H * 0.05;
          blobPath(cx, cy, p * W * 1.35, t, idx);
        } else if (tr === 'wave') {
          wavePath(lerp(H + 80, -140, p), t, idx);
        } else if (tr === 'slide') {
          ctx.beginPath(); ctx.rect(W * (1 - p), 0, W * p + 1, H);
        } else if (tr === 'circle') {
          ctx.beginPath(); ctx.arc(W / 2, H / 2, p * W * 0.6, 0, Math.PI * 2);
        }
        ctx.clip();
        drawCard(c, t);
        ctx.restore();
      }
    } else if (tr === 'punch' && lt < 0.25) {
      const s = lerp(1.08, 1, eOutCubic(lt / 0.25));
      ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
      drawCard(c, t);
    } else {
      drawCard(c, t);
    }
    ctx.restore();
    drawBadge(t, idx > 0 && d > 0 && lt < d * 0.7 ? cards[idx - 1] : c);
  }

  // small persistent wordmark + "Wrapped" tag in the corner
  function drawBadge(t, c) {
    if (c.noBadge || !LOGO.img) return;
    const light = LIGHT[c.bg];
    const col = light ? COL.green : COL.cream;
    const h = 30;
    const k = h / LOGO.img.height;
    const w = LOGO.img.width * k;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.drawImage(logoTint(col), 60, H - 60 - h, w, h);
    ctx.font = font(30, 800, LYR);
    ctx.fillStyle = light ? COL.dark : COL.yellow;
    ctx.fillText('Wrapped', 60 + w + 14, H - 62);
    ctx.restore();
  }

  window.QartLyrics = {
    W, H,
    async init(canvas, cardList) {
      canvas.width = W; canvas.height = H;
      ctx = canvas.getContext('2d');
      await Promise.all([
        document.fonts.load(`900 80px Nunito`), document.fonts.load(`800 80px Nunito`),
        document.fonts.load(`700 80px Fredoka`),
      ]);
      LOGO.img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'qart-logo.png'; });
      const timing = window.QART_TIMING || {};
      cardList.forEach(c => { const k = timing[String(c.t)]; if (k) { c.t = k.t; c.wtimes = k.w; } });
      cards = cardList.slice().sort((a, b) => a.t - b.t);
      cards.forEach((c, i) => { if (c.e == null) c.e = cards[i + 1] ? cards[i + 1].t : c.t + 3; });
      cards.forEach(prepCard);
    },
    renderAt,
  };
})();
