// Pairing, told by the same glass: the phone passes over the code, the code folds into six
// digits on both screens, the computer allows it.
import { Stage, Spring, live } from "./stage.js";
import { arrow, fall, fit, key, monitor, rim, rr, text, tone, windowBox, colorScheme } from "./draw.js";
import { QR } from "./qr.js";

const U = 300, TALL = 640, CODE = "482177";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const DIGITS = {};
Object.assign(DIGITS, { 1: "00100011000010000100001000010001110", 2: "01110100010000100010001000100011111", 4: "00010001100101010010111110001000010", 7: "11111000010001000100010000100001000", 8: "01110100011000101110100011000101110" });

export class Pair {
  constructor(words, calm) {
    this.words = words; this.calm = calm; this.tone = tone();
    this.gx = new Spring(0, 1.0, 0.94); this.fr = new Spring(0.9, 0.5, 1); this.sw = new Spring(0, 0.42, 1); this.lock = new Spring(0, 0.3, 0.74);
    this.fold = 0; this.code = 0; this.done = 0; this.type = 0; this.glow = 0; this.ember = { x: 0.5, y: 0.45 }; this.t = -1; this.phase = 0;
    this.modules = [];
    QR.forEach((row, y) => [...row].forEach((v, x) => { if (v === "1") this.modules.push({ x, y, d: Math.abs(x - 12) + Math.abs(y - 12), j: ((x * 7 + y * 13) % 17) / 17 }); }));
    if (calm) { this.fold = 1; this.code = 1; this.done = 1; this.type = 1; this.sw.jump(1); this.phase = 3; }
  }
  layout(w, h) {
    this.w = w; this.h = h; const small = w < 560, pad = small ? 14 : 40;
    const ph = small ? h * 0.80 : h * 0.88, pw = ph * U / TALL;
    const mw = small ? w * 0.98 : Math.min(w - pad * 2 - pw * 0.52, (h - pad - 64) * 1.45), mh = mw / 1.45;
    this.mon = { x: small ? -w * 0.12 : pad, y: small ? 20 : pad * 0.8, w: mw, h: mh, r: mw * 0.036, in: mw * 0.0145, stand: mw * 0.085 };
    this.phone = { w: pw, h: ph, x: w - pw - (small ? 14 : pad), y: h - ph - (small ? 12 : 20), r: pw * 0.155, bezel: pw * 0.085, unit: Math.max(0.62, pw / U) }; this.s = pw / U;
    const m = this.mon, q = mh * 0.52; this.qr = { x: m.x + (small ? mw * 0.17 : mw * 0.10), y: m.y + mh * 0.29, s: q };
    this.over = { x: this.qr.x + q / 2 - pw / 2, y: Math.max(4, this.qr.y + q / 2 - ph * 0.40) };
    // where each module goes: the dots of the six digits
    const cw = q * 1.06, dot = cw / (6 * 5 + 5 * 1.5 + 2), pts = []; let ox = this.qr.x + q / 2 - (dot * (6 * 5 + 4 * 1.35 + 3.4)) / 2; const oy = this.qr.y + q * 0.36 - dot * 3.5;
    [...CODE].forEach((c, i) => { [...DIGITS[c]].forEach((v, k) => { if (v === "1") pts.push([ox + (k % 5) * dot, oy + Math.floor(k / 5) * dot]); }); ox += dot * (i === 2 ? 5 + 3.4 : 6.35); });
    this.dots = { size: dot * 0.86, pts, x: this.qr.x + q / 2, y: oy + dot * 6.9, h: dot * 6.9 };
    const order = [...this.modules].sort((a, b) => a.x - b.x || a.y - b.y); order.forEach((m, i) => { m.to = Math.floor(i * pts.length / order.length); });
  }
  back(x) {
    const T = this.tone, L = this.words, a = monitor(x, T, this.mon), small = this.w < 560;
    x.save(); rr(x, a.x, a.y, a.w, a.h, a.r); x.clip();
    x.fillStyle = fall(x, a.x, a.y, a.w, a.h, T.dark ? ["#2a2a2e", "#17171a", "#0c0c0e"] : ["#fbfbfc", "#f1f1f3", "#e4e4e8"]); x.fillRect(a.x, a.y, a.w, a.h);
    const u = a.w / 100, q = this.qr, left = q.x, done = this.done, waiting = 1 - ease(this.code * 1.4);
    const head = (s, sub, al) => { if (al <= 0.01) return; x.globalAlpha = al; const room = small ? a.w * 0.62 : a.w * 0.80; text(x, s, left, a.y + a.h * 0.135, fit(x, s, room, u * 4.7, 600), T.ink, 600); text(x, sub, left, a.y + a.h * 0.20, fit(x, sub, room, u * 2.55, 400), T.muted); x.globalAlpha = 1; };
    head(L.title, L.once, waiting); head(L.compare, L.same, ease((this.code - 0.4) * 1.8) * (1 - ease(done * 2))); head(L.paired, L.after, ease(done * 2 - 1));
    // the paper, and the code printed on it
    const f = this.fold, off = ease((f - 0.3) * 4.5), flat = off, n = QR.length, m = q.s / (n + 8);
    const ph = q.s * (1 - 0.42 * flat), pg = 1 - ease(done * 2.2);
    if (pg > 0) {
      x.globalAlpha = pg * (1 - 0.999 * off); x.fillStyle = T.paper; rr(x, q.x, q.y, q.s, ph, q.s * 0.075); x.fill();
      if (!T.dark) { x.strokeStyle = "rgba(0,0,0,.08)"; x.lineWidth = 1; x.stroke(); } x.globalAlpha = 1;
    }
    const ink = [25, 25, 27], end = T.dark ? [237, 237, 239] : [25, 25, 27];
    if (f <= 0) { x.fillStyle = T.module; for (const p of this.modules) x.fillRect(q.x + (p.x + 4) * m - 0.25, q.y + (p.y + 4) * m - 0.25, m + 0.5, m + 0.5); }
    else if (pg > 0) {
      const typed = ease(this.type); if (typed > 0) { x.globalAlpha = pg * typed; text(x, `${CODE.slice(0, 3)} ${CODE.slice(3)}`, this.dots.x, this.dots.y, this.dots.h * 1.42, T.ink, 600, "center"); }
      x.globalAlpha = pg * (1 - typed);
      for (const p of this.modules) {
        const k = ease((f * 1.9 - p.d / 24 * 0.55 - p.j * 0.35)), to = this.dots.pts[p.to], x0 = q.x + (p.x + 4) * m, y0 = q.y + (p.y + 4) * m, arc = Math.sin(Math.PI * k) * q.s * 0.10 * (p.j - 0.3);
        const sz = m + (this.dots.size - m) * k, c = ink.map((v, i) => Math.round(v + (end[i] - v) * off));
        x.fillStyle = `rgb(${c})`; rr(x, x0 + (to[0] - x0) * k, y0 + (to[1] - y0) * k - arc, sz, sz, sz * 0.42 * k); x.fill();
      }
      x.globalAlpha = 1;
    }
    // Allow
    const by = q.y + q.s * 0.74, ba = ease(this.code * 2 - 1) * (1 - ease(done * 2.2)); this.allow = { x: q.x + q.s * 0.24, y: by + u * 3.6 };
    if (ba > 0) {
      x.globalAlpha = ba; const bw = q.s * 0.48, bh = u * 7.2;
      x.fillStyle = T.accent; rr(x, q.x, by, bw, bh, bh * 0.36); x.fill(); text(x, L.allow, q.x + bw / 2, by + bh * 0.62, fit(x, L.allow, bw * 0.8, u * 2.9, 600), T.onAccent, 600, "center");
      key(x, T, q.x + bw + u * 1.6, by, bw, bh, bh * 0.36); text(x, L.deny, q.x + bw * 1.5 + u * 1.6, by + bh * 0.62, fit(x, L.deny, bw * 0.8, u * 2.9, 500), T.ink, 500, "center"); x.globalAlpha = 1;
    }
    // the phone, in the list of phones
    const da = ease(done * 2 - 1);
    if (da > 0) {
      x.globalAlpha = da; const rw = small ? a.w * 0.62 : a.w * 0.52, rh = u * 12, ry = q.y + (1 - da) * u * 1.4; key(x, T, q.x, ry, rw, rh, u * 2.6);
      x.strokeStyle = T.ink; x.lineWidth = u * 0.32; rr(x, q.x + u * 3.2, ry + u * 3, u * 3.6, u * 6, u * 0.9); x.stroke();
      const g = x.createRadialGradient(q.x + u * 5.9, ry + u * 8, 0, q.x + u * 5.9, ry + u * 8, u * 1.9); g.addColorStop(0, "#ffb07a"); g.addColorStop(1, "rgba(238,133,89,0)"); x.fillStyle = g; x.fillRect(q.x + u * 3, ry + u * 5, u * 6, u * 6);
      text(x, L.phone, q.x + u * 9.4, ry + u * 5.6, u * 3, T.ink, 600); text(x, L.on, q.x + u * 9.4, ry + u * 9.1, u * 2.4, T.live); x.globalAlpha = 1;
    }
    x.restore();
    const g = x.createLinearGradient(a.x, a.y, a.x + a.w * 0.5, a.y + a.h * 0.8); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(0.5, "rgba(255,255,255,0)");
    x.fillStyle = g; rr(x, a.x, a.y, a.w, a.h, a.r); x.fill(); x.strokeStyle = T.dark ? "rgba(0,0,0,.55)" : "rgba(0,0,0,.2)"; x.lineWidth = 1; x.stroke();
  }
  /** The phone looking for the code. */
  ui(x) {
    const T = this.tone, L = this.words; x.scale(this.s, this.s);
    const cx = 150, cy = 256, r = 108 - 14 * this.lock.x, len = 34, rad = 26;
    x.strokeStyle = this.lock.x > 0.02 ? T.accent : T.ink; x.lineWidth = 3.4; x.lineCap = "round";
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(cx + sx * r, cy + sy * (r - len - rad)); x.lineTo(cx + sx * r, cy + sy * (r - rad)); x.quadraticCurveTo(cx + sx * r, cy + sy * r, cx + sx * (r - rad), cy + sy * r); x.lineTo(cx + sx * (r - rad - len), cy + sy * r); x.stroke(); }
    key(x, T, 22, 526, 256, 76, 26); text(x, L.scan, 150, 560, fit(x, L.scan, 226, 17, 600), T.ink, 600, "center"); text(x, L.scanHint, 150, 582, fit(x, L.scanHint, 232, 14, 400), T.muted, 400, "center");
  }
  /** The phone showing the same six digits, then paired. */
  ui2(x) {
    const T = this.tone, L = this.words, d = ease(this.done); x.scale(this.s, this.s);
    const lines = (list, y, size, color, weight, gap) => list.forEach((s, i) => text(x, s, 150, y + i * gap, fit(x, s, 246, size, weight), color, weight, "center"));
    if (d < 1) { x.globalAlpha = 1 - d; text(x, L.confirm, 150, 176, fit(x, L.confirm, 250, 21, 600), T.ink, 600, "center"); text(x, `${CODE.slice(0, 3)} ${CODE.slice(3)}`, 150, 286, 58, T.ink, 600, "center"); lines(L.confirmBody, 350, 15, T.muted, 400, 22); }
    if (d > 0) {
      x.globalAlpha = d; x.fillStyle = T.accent; x.beginPath(); x.arc(150, 236, 40, 0, 7); x.fill();
      x.strokeStyle = T.onAccent; x.lineWidth = 5; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(132, 237); x.lineTo(145, 250); x.lineTo(169, 223); x.stroke();
      lines(L.donePhone, 322, 21, T.ink, 600, 27); lines(L.doneBody, 322 + L.donePhone.length * 27 + 8, 15, T.muted, 400, 22);
    }
    x.globalAlpha = 1;
  }
  arrow(x) { arrow(x); }
  frame() {
    const p = this.phone, k = this.gx.x, T = this.tone, al = this.allow || { x: 0, y: 0 }, go = clamp((this.t - 4.3) / 0.8, 0, 1), e = ease(go), gone = ease((this.t - 5.9) / 0.3);
    return {
      dark: T.dark, canvas: T.canvas, plate: { x: 0, y: 0, scale: 1, alpha: 1, lift: 0 },
      arrow: { x: this.qr.x + this.qr.s * (0.95 - 0.68 * e), y: al.y + this.qr.s * 0.5 * (1 - e), scale: clamp(this.mon.w / 640, 0.62, 1) * (this.t > 5.2 && this.t < 5.36 ? 0.82 : 1), alpha: this.t > 4.2 && this.t < 6.2 ? ease(go * 4) * (1 - gone) : 0 },
      phone: { ...p, x: p.x + (this.over.x - p.x) * k, y: p.y + (this.over.y - p.y) * k }, seen: 1, frost: this.fr.x, swap: clamp(this.sw.x, 0, 1),
      ember: { x: p.x + (this.over.x - p.x) * k + this.ember.x * p.w, y: p.y + (this.over.y - p.y) * k + this.ember.y * p.h, z: this.glow },
    };
  }
  step(dt) {
    let busy = false; for (const s of [this.gx, this.fr, this.sw]) busy = s.step(dt) || busy;
    if (this.lock.step(dt)) { busy = true; this.stage.paint("ui"); }
    if (this.glow > 0) { this.glow = Math.max(0, this.glow - dt * (0.3 + this.glow * 1.3)); busy = true; }
    if (this.t < 0) return busy;
    this.t += dt; const t = this.t, was = [this.fold, this.code, this.done, this.type]; this.type = clamp((t - 3.35) / 0.4, 0, 1);
    if (t > 0.35) { this.gx.go(t < 2.35 ? 1 : 0); this.fr.go(t < 2.2 ? 0.05 : 0.9); }
    if (t > 1.75 && !this.lock.to) { this.lock.go(1); this.glow = 0.9; this.ember = { x: 0.5, y: 0.4 }; }
    this.fold = clamp((t - 2.15) / 1.25, 0, 1); this.code = clamp((t - 2.7) / 0.9, 0, 1); if (t > 2.35) this.sw.go(1);
    this.done = clamp((t - 5.35) / 0.75, 0, 1); if (t > 5.4 && !this.lit) { this.lit = true; this.glow = 0.85; this.ember = { x: 0.5, y: 0.37 }; }
    if (was[0] !== this.fold || was[1] !== this.code || was[2] !== this.done || was[3] !== this.type) this.stage.paint("back"); if (was[2] !== this.done) this.stage.paint("ui2");
    const phase = t < 2.15 ? 1 : t < 5.3 ? 2 : 3; if (phase !== this.phase) { this.phase = phase; this.onphase?.(phase); }
    if (t > 7) { this.t = -1; this.onphase?.(4); } return true;
  }
  play() { this.gx.jump(0); this.fr.jump(0.9); this.sw.jump(0); this.lock.jump(0); this.fold = this.code = this.done = this.type = this.glow = 0; this.lit = false; this.phase = 0; this.t = 0; for (const n of ["back", "ui", "ui2"]) this.stage.paint(n); this.stage.wake(); }
}
export function startPair(canvas, words, calm, onphase) {
  const pair = new Pair(words, calm), stage = pair.stage = new Stage(canvas, pair); pair.onphase = onphase;
  colorScheme.addEventListener("change", () => { pair.tone = tone(); stage.resize(); });
  live(stage, () => { if (!calm) pair.play(); }); if (calm) onphase(4);
  return pair;
}
