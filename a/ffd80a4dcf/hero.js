// The opening scene: the mark, alive. Move on the glass phone and the computer behind it follows.
import { Stage, Spring, live } from "./stage.js";
import { ICONS, arrow, fall, fit, icon, key, monitor, rim, rr, shore, text, tone, windowBox, colorScheme } from "./draw.js";

const U = 300; // the phone is drawn 300 units wide and scaled
const TALL = 640;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export class Hero {
  constructor(words, calm) {
    this.words = words; this.calm = calm; this.tone = tone();
    this.plateIn = new Spring(calm ? 1 : 0, 0.9, 1); this.phoneIn = new Spring(calm ? 1 : 0, 1.05, 0.9);
    this.px = new Spring(0, 0.09, 1); this.py = new Spring(0, 0.09, 1); this.press = new Spring(1, 0.18, 0.7);
    this.glow = 0; this.held = false; this.finger = { x: 0.62, y: 0.6 };
    this.playing = false; this.time = 87; this.song = 0; this.script = null; this.menu = null;
    this.at = { x: 0.62, y: 0.72 };
  }
  layout(w, h) {
    this.w = w; this.h = h;
    const small = w < 560, pad = small ? 18 : 40;
    const ph = small ? h - 26 : h * 0.86, pw = ph * U / TALL;
    this.phone = { w: pw, h: ph, x: w - pw - (small ? 16 : pad), y: h - ph - (small ? 12 : 22), r: pw * 0.128, bezel: pw * 0.085, unit: Math.max(0.62, pw / U) };
    this.s = pw / U;
    const mw = small ? w * 1.02 : Math.min(w - pad * 2 - pw * 0.42, (h - pad - 70) * 1.52);
    const mh = mw / 1.56;
    this.mon = { x: small ? -w * 0.13 : Math.max(pad, w - pad - pw * 0.42 - mw), y: small ? 22 : pad * 0.8, w: mw, h: mh, r: mw * 0.034, in: mw * 0.0135, stand: mw * 0.085 };
    const m = this.mon; this.scr = { x: m.x + m.in, y: m.y + m.in, w: m.w - 2 * m.in, h: m.h - 2 * m.in };
    const s = this.scr, k = small ? 1.12 : 1, ww = s.w * 0.44 * k;
    this.win = { x: small ? s.x + s.w * 0.13 : s.x + s.w * 0.095, y: s.y + s.h * 0.2, w: ww, h: ww * 0.62, r: s.w * 0.016 };
    const c = this.win; this.playAt = { x: c.x + c.w * 0.665, y: c.y + c.h * 0.78, r: c.w * 0.062 };
    this.keys = { prev: { x: c.x + c.w * 0.49, y: c.y + c.h * 0.78 }, next: { x: c.x + c.w * 0.84, y: c.y + c.h * 0.78 } };
    this.pad = { x: 14, y: 98, w: 226, h: 374 }; this.strip = { x: 248, y: 98, w: 38, h: 374 };
    this.place();
  }
  place() { this.px.jump(this.scr.x + this.at.x * this.scr.w); this.py.jump(this.scr.y + this.at.y * this.scr.h); }

  back(x) {
    const T = this.tone, L = this.words, area = monitor(x, T, this.mon);
    x.save(); rr(x, area.x, area.y, area.w, area.h, area.r); x.clip();
    shore(x, T, area);
    // the bar along the bottom
    const bh = area.h * 0.072, by = area.y + area.h - bh;
    x.fillStyle = T.bar; x.fillRect(area.x, by, area.w, bh);
    const tiles = ["#5c8fc7", "#e2825a", "#7fb08a", "#e8be63", "#8a7fb8"], ts = bh * 0.54, gap = bh * 0.34, all = tiles.length * ts + (tiles.length - 1) * gap;
    tiles.forEach((c, i) => {
      const tx = area.x + area.w * 0.42 - all / 2 + i * (ts + gap);
      x.fillStyle = c; rr(x, tx, by + (bh - ts) / 2, ts, ts, ts * 0.26); x.fill();
      if (i === 1) { x.fillStyle = T.accent; rr(x, tx + ts * 0.25, by + bh - bh * 0.13, ts * 0.5, bh * 0.05, 2); x.fill(); }
    });
    // the player
    const w = this.win, song = L.songs[this.song]; windowBox(x, T, w);
    const p = w.w * 0.055, art = w.w * 0.36, u = w.w / 100;
    x.save(); rr(x, w.x + p, w.y + p, art, w.h - 2 * p, u * 2.4); x.clip();
    this.cover(x, w.x + p, w.y + p, art, w.h - 2 * p); x.restore();
    const tx = w.x + p + art + p, tw = w.w - art - 3 * p;
    text(x, song[0], tx, w.y + p + u * 6.6, fit(x, song[0], tw, u * 6, 600), T.ink, 600);
    text(x, song[1], tx, w.y + p + u * 12.4, fit(x, song[1], tw, u * 4.1, 400), T.muted, 400);
    const ly = w.y + w.h * 0.50;
    x.fillStyle = T.track; rr(x, tx, ly, tw, u * 0.9, u); x.fill();
    x.fillStyle = T.accent; rr(x, tx, ly, tw * this.time / song[2], u * 0.9, u); x.fill();
    text(x, mmss(this.time), tx, ly + u * 5.2, u * 3.1, T.muted); text(x, mmss(song[2]), tx + tw, ly + u * 5.2, u * 3.1, T.muted, 400, "right");
    const b = this.playAt; x.fillStyle = T.accent; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill();
    x.strokeStyle = T.onAccent; x.lineCap = x.lineJoin = "round"; x.lineWidth = b.r * 0.2; x.beginPath();
    if (this.playing) { x.moveTo(b.x - b.r * 0.24, b.y - b.r * 0.34); x.lineTo(b.x - b.r * 0.24, b.y + b.r * 0.34); x.moveTo(b.x + b.r * 0.24, b.y - b.r * 0.34); x.lineTo(b.x + b.r * 0.24, b.y + b.r * 0.34); x.stroke(); }
    else { x.fillStyle = T.onAccent; x.moveTo(b.x - b.r * 0.2, b.y - b.r * 0.34); x.lineTo(b.x + b.r * 0.38, b.y); x.lineTo(b.x - b.r * 0.2, b.y + b.r * 0.34); x.closePath(); x.fill(); x.stroke(); }
    x.strokeStyle = T.ink; x.fillStyle = T.ink; x.lineWidth = u * 0.8;
    for (const [q, d] of [[this.keys.prev, -1], [this.keys.next, 1]]) {
      const r = u * 2; x.beginPath(); x.moveTo(q.x - d * r, q.y - r); x.lineTo(q.x + d * r * 0.7, q.y); x.lineTo(q.x - d * r, q.y + r); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(q.x + d * r * 1.25, q.y - r); x.lineTo(q.x + d * r * 1.25, q.y + r); x.stroke();
    }
    if (this.menu) {
      const f = Math.max(9, area.w * 0.017), mw = f * 11.5, rows = L.menu;
      windowBox(x, T, { x: this.menu.x, y: this.menu.y, w: mw, h: f * 2.05 * rows.length + f * 0.8, r: f * 0.6 });
      rows.forEach((r, i) => text(x, r, this.menu.x + f, this.menu.y + f * 1.85 + i * f * 2.05, f, T.ink));
    }
    x.restore();
    // light lying on the glass of the screen
    const g = x.createLinearGradient(area.x, area.y, area.x + area.w * 0.5, area.y + area.h * 0.8);
    g.addColorStop(0, "rgba(255,255,255,.13)"); g.addColorStop(0.5, "rgba(255,255,255,0)");
    x.fillStyle = g; rr(x, area.x, area.y, area.w, area.h, area.r); x.fill();
    x.strokeStyle = this.tone.dark ? "rgba(0,0,0,.55)" : "rgba(0,0,0,.22)"; x.lineWidth = 1; x.stroke();
  }
  cover(x, l, t, w, h) {
    const night = this.song === 1, g = x.createLinearGradient(0, t, 0, t + h);
    (night ? ["#152238", "#34507a", "#7c93ad"] : ["#23303d", "#8a6a62", "#e9a06b"]).forEach((c, i) => g.addColorStop(i / 2, c));
    x.fillStyle = g; x.fillRect(l, t, w, h);
    if (night) {
      x.fillStyle = "#e9eef5"; x.beginPath(); x.arc(l + w * 0.7, t + h * 0.26, w * 0.09, 0, 7); x.fill();
      x.fillStyle = "#0c131f"; x.fillRect(l, t + h * 0.68, w, h * 0.32);
      x.fillStyle = "#1a2536"; rr(x, l - w * 0.1, t + h * 0.52, w * 0.98, h * 0.17, w * 0.07); x.fill();
      x.fillStyle = "#ffcf97"; for (let i = 0; i < 5; i++) { rr(x, l + w * (0.03 + i * 0.16), t + h * 0.565, w * 0.1, h * 0.05, 2); x.fill(); }
    } else {
      const sea = t + h * 0.68; x.fillStyle = "#ffc48f"; x.beginPath(); x.arc(l + w * 0.68, t + h * 0.54, w * 0.16, 0, 7); x.fill();
      x.fillStyle = "#1b2530"; x.fillRect(l, sea, w, h);
      x.fillStyle = "#ffc48f"; [[0.05, 0.34, 0.8], [0.1, 0.22, 0.55], [0.15, 0.12, 0.35]].forEach(([d, k, a]) => { x.globalAlpha = a; rr(x, l + w * (0.68 - k / 2), sea + h * d, w * k, h * 0.014, 3); x.fill(); }); x.globalAlpha = 1;
      x.fillStyle = "#0e151b"; x.beginPath(); x.moveTo(l, sea); x.lineTo(l, sea - h * 0.13); x.quadraticCurveTo(l + w * 0.26, sea - h * 0.16, l + w * 0.4, sea); x.fill();
      x.fillRect(l + w * 0.12, sea - h * 0.25, w * 0.14, h * 0.13); x.beginPath(); x.moveTo(l + w * 0.09, sea - h * 0.24); x.lineTo(l + w * 0.19, sea - h * 0.32); x.lineTo(l + w * 0.29, sea - h * 0.24); x.fill();
      x.fillStyle = "#ffc48f"; x.fillRect(l + w * 0.175, sea - h * 0.21, w * 0.035, h * 0.035);
    }
  }
  ui(x) {
    const T = this.tone, L = this.words; x.scale(this.s, this.s);
    // the phone's own bar: clock, camera, battery
    text(x, "21:32", 27, 27.5, 11.5, T.ink, 600);
    x.fillStyle = "rgba(0,0,0,.72)"; x.beginPath(); x.arc(150, 23.5, 5, 0, 7); x.fill();
    x.strokeStyle = x.fillStyle = T.ink; x.lineWidth = 1.1; rr(x, 254, 19, 16, 8.6, 2.6); x.stroke(); rr(x, 255.8, 20.8, 10, 5, 1.2); x.fill(); rr(x, 271.4, 21.6, 1.5, 3.4, 0.7); x.fill();
    for (let i = 0; i < 4; i++) { rr(x, 236 + i * 3.2, 24.8 - i * 1.9, 2.1, 2.9 + i * 1.9, 0.7); x.fill(); }
    // the computer's name
    key(x, T, 12, 40, 276, 48, 24);
    x.strokeStyle = T.ink; x.lineWidth = 1.9; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(36, 58); x.lineTo(30, 64); x.lineTo(36, 70); x.stroke();
    text(x, L.pc, 52, 69.8, fit(x, L.pc, 130, 17, 600), T.ink, 600);
    text(x, L.on, 264, 68.6, 12.5, T.muted, 400, "right");
    x.font = `400 12.5px "Instrument Sans", system-ui`; const lw = x.measureText(L.on).width;
    x.fillStyle = T.live; x.beginPath(); x.arc(264 - lw - 11, 64.2, 4, 0, 7); x.fill();
    // the surface and its strip
    const p = this.pad, s = this.strip; key(x, T, p.x, p.y, p.w, p.h, 24); key(x, T, s.x, s.y, s.w, s.h, 19);
    x.strokeStyle = T.muted; x.lineWidth = 1.4;
    for (let i = 0; i < 25; i++) { const y = s.y + 32 + i * (s.h - 64) / 24, a = 1 - Math.abs(i - 12) / 13; x.globalAlpha = 0.12 + a * 0.62; x.beginPath(); x.moveTo(s.x + 12, y); x.lineTo(s.x + 26, y); x.stroke(); }
    x.globalAlpha = 1;
    key(x, T, 14, 482, 116, 50, 17); key(x, T, 138, 482, 40, 50, 17); key(x, T, 186, 482, 100, 50, 17);
    text(x, L.left, 72, 511.5, fit(x, L.left, 92, 13, 500), T.muted, 500, "center"); text(x, L.right, 236, 511.5, fit(x, L.right, 82, 13, 500), T.muted, 500, "center");
    x.strokeStyle = T.muted; x.lineWidth = 1.5; rr(x, 153, 497, 10, 20, 5); x.stroke(); x.beginPath(); x.moveTo(158, 502); x.lineTo(158, 506); x.stroke();
    // the tabs
    key(x, T, 10, 546, 280, 80, 40);
    const n = L.tabs.length, cell = 268 / n;
    L.tabs.forEach(([id, label], i) => {
      const cx = 16 + cell * (i + 0.5), on = i === 0;
      if (on) { x.fillStyle = T.dark ? "rgba(255,255,255,.09)" : "rgba(255,255,255,.75)"; rr(x, cx - 24, 553, 48, 66, 24); x.fill(); rim(x, cx - 24, 553, 48, 66, 24, T.keyRim, 0.8); }
      icon(x, ICONS[id], cx - 10, 564, 20, on ? T.accent : T.muted, 1.7);
      text(x, label, cx, 603, fit(x, label, cell - 5, 10.2, on ? 600 : 400), on ? T.accent : T.muted, on ? 600 : 400, "center");
    });
  }
  arrow(x) { arrow(x); }

  frame() {
    const T = this.tone, a = this.plateIn.x, b = this.phoneIn.x, p = this.phone;
    return {
      dark: T.dark, canvas: T.canvas,
      plate: { x: this.mon.x + this.mon.w / 2, y: this.mon.y + this.mon.h / 2, scale: 0.94 + 0.06 * a, alpha: clamp(a * 1.15, 0, 1), lift: (1 - a) * 22 },
      arrow: { x: this.px.x, y: this.py.x, scale: this.press.x * clamp(this.scr.w / 640, 0.62, 1), alpha: clamp((b - 0.7) * 4, 0, 1) },
      phone: { ...p, x: p.x + (1 - b) * p.w * 0.55, y: p.y + (1 - b) * p.h * 0.5 }, seen: clamp(b * 2.2, 0, 1), frost: 0.72,
      ember: { x: p.x + this.finger.x * p.w, y: p.y + this.finger.y * p.h, z: this.glow },
    };
  }
  step(dt) {
    let busy = false;
    for (const s of [this.plateIn, this.phoneIn, this.px, this.py, this.press]) busy = s.step(dt) || busy;
    if (this.script) busy = this.script(dt) || busy;
    if (!this.held && this.glow > 0) { this.glow = Math.max(0, this.glow - dt * (0.35 + this.glow * 1.5)); busy = true; }
    return busy;
  }

  /** Once, on arrival: a finger crosses the glass, the pointer follows it to the play key. */
  demo() {
    const from = { x: this.px.x, y: this.py.x }, to = this.playAt; let t = 0, tapped = false;
    this.script = (dt) => {
      t += dt; const k = clamp((t - 1.0) / 1.15, 0, 1), e = k * k * (3 - 2 * k), bow = Math.sin(Math.PI * e);
      if (t > 1.0 && k < 1) {
        this.held = true; this.glow = Math.min(1, this.glow + dt * 6);
        this.finger = { x: 0.62 - 0.30 * e, y: 0.56 - 0.20 * e + bow * 0.05 };
        this.px.jump(from.x + (to.x - from.x) * e); this.py.jump(from.y + (to.y - from.y) * e + bow * this.scr.h * 0.05);
      }
      if (k === 1 && !tapped && t > 2.45) { tapped = true; this.held = false; this.glow = 1; this.click(); this.script = null; this.keep(); return true; }
      return true;
    };
  }
  keep() { this.at = { x: (this.px.to - this.scr.x) / this.scr.w, y: (this.py.to - this.scr.y) / this.scr.h }; }
  click(right) {
    this.press.x = 0.8; this.press.go(1); const X = this.px.to, Y = this.py.to, near = (q, r) => Math.hypot(X - q.x, Y - q.y) < r;
    if (right) this.menu = { x: Math.min(X, this.scr.x + this.scr.w * 0.78), y: Math.min(Y, this.scr.y + this.scr.h * 0.72) };
    else if (this.menu) this.menu = null;
    else if (near(this.playAt, this.playAt.r * 1.5)) this.playing = !this.playing;
    else if (near(this.keys.next, this.playAt.r * 1.3)) { this.song = 1 - this.song; this.time = 0; }
    else if (near(this.keys.prev, this.playAt.r * 1.3)) { if (this.time < 3) this.song = 1 - this.song; this.time = 0; }
    this.stage.paint("back"); this.stage.wake();
  }
}

export function startHero(canvas, words, calm) {
  const hero = new Hero(words, calm), stage = hero.stage = new Stage(canvas, hero);
  const local = (e) => { const b = canvas.getBoundingClientRect(), p = hero.phone; return { x: (e.clientX - b.left - p.x) / p.w, y: (e.clientY - b.top - p.y) / p.h }; };
  const spot = (q) => { const x = q.x * U, y = q.y * TALL, i = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (i(hero.pad)) return "pad"; if (y > 482 && y < 532) return x < 134 ? "left" : x > 182 ? "right" : "pad"; if (y > 546 && y < 626 && x > 10 && x < 290) return "tab" + clamp(Math.floor((x - 16) / (268 / words.tabs.length)), 0, words.tabs.length - 1); return x > 0 && x < U && y > 0 && y < TALL ? "phone" : ""; };
  let last = null, moved = 0, down = false;
  const stopDemo = () => { if (hero.script) { hero.script = null; hero.held = false; } hero.plateIn.go(1); hero.phoneIn.go(1); };
  canvas.addEventListener("pointermove", (e) => {
    const q = local(e), at = spot(q), mouse = e.pointerType === "mouse";
    canvas.style.cursor = at.startsWith("tab") || at === "left" || at === "right" ? "pointer" : at === "pad" ? "none" : "";
    if ((mouse && at === "pad") || (down && last)) {
      if (last) {
        stopDemo();
        const k = hero.scr.w / hero.phone.w * 1.35, dx = (q.x - last.x) * hero.phone.w * k, dy = (q.y - last.y) * hero.phone.h * k * 0.62; moved += Math.hypot(dx, dy);
        hero.px.go(clamp(hero.px.to + dx, hero.scr.x + 2, hero.scr.x + hero.scr.w - 6)); hero.py.go(clamp(hero.py.to + dy, hero.scr.y + 2, hero.scr.y + hero.scr.h - 8)); hero.keep();
      }
      last = q; hero.finger = q; hero.held = true; hero.glow = Math.max(hero.glow, down ? 1 : 0.62); stage.wake();
    } else if (last && !down) { last = null; hero.held = false; stage.wake(); }
  });
  canvas.addEventListener("pointerdown", (e) => {
    const q = local(e); if (!spot(q) || e.button) return;
    down = true; moved = 0; last = q; stopDemo(); hero.finger = q; hero.held = true; hero.glow = 1; stage.wake();
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer already left */ }
  });
  const up = (e) => {
    if (!down) return; down = false; const at = spot(last || local(e));
    if (e.type === "pointerup" && moved < 10) {
      if (at === "pad" || at === "left") hero.click(); else if (at === "right") hero.click(true);
      else if (at.startsWith("tab")) document.getElementById("f-" + words.tabs[+at.slice(3)][0])?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    }
    if (e.pointerType !== "mouse") last = null; hero.held = false; stage.wake();
  };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", () => { if (!down) { last = null; hero.held = false; stage.wake(); } });
  canvas.addEventListener("contextmenu", (e) => { if (spot(local(e)) === "pad") { e.preventDefault(); hero.click(true); } });
  colorScheme.addEventListener("change", () => { hero.tone = tone(); stage.resize(); });
  // The song is the only thing that goes on by itself, once a second, while it plays and is seen.
  setInterval(() => { if (hero.playing && stage.visible && !document.hidden) { hero.time++; if (hero.time >= words.songs[hero.song][2]) { hero.time = 0; hero.song = 1 - hero.song; } stage.paint("back"); if (!stage.raf) stage.draw(); } }, 1000);
  live(stage);
  if (!calm) { hero.plateIn.go(1); requestAnimationFrame(() => { setTimeout(() => { hero.phoneIn.go(1); stage.wake(); }, 180); hero.demo(); stage.wake(); }); }
  return hero;
}
