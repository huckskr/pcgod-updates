// Flat drawing shared by the two scenes: the computer, its little programs, the phone's keys.
export const ICONS = {
  mouse: "M6.5,4L17.5,4A3,3 0 0 1 20.5,7L20.5,17A3,3 0 0 1 17.5,20L6.5,20A3,3 0 0 1 3.5,17L3.5,7A3,3 0 0 1 6.5,4ZM3.5,15.5L20.5,15.5M12,15.5L12,20",
  keyboard: "M5,6L19,6A2.5,2.5 0 0 1 21.5,8.5L21.5,15.5A2.5,2.5 0 0 1 19,18L5,18A2.5,2.5 0 0 1 2.5,15.5L2.5,8.5A2.5,2.5 0 0 1 5,6ZM6,10L6.01,10M9.5,10L9.51,10M13,10L13.01,10M16.5,10L16.51,10M8,14.5L16,14.5",
  deck: "M6.2,4L8.6,4A2.2,2.2 0 0 1 10.8,6.2L10.8,8.6A2.2,2.2 0 0 1 8.6,10.8L6.2,10.8A2.2,2.2 0 0 1 4,8.6L4,6.2A2.2,2.2 0 0 1 6.2,4ZM15.4,4L17.8,4A2.2,2.2 0 0 1 20,6.2L20,8.6A2.2,2.2 0 0 1 17.8,10.8L15.4,10.8A2.2,2.2 0 0 1 13.2,8.6L13.2,6.2A2.2,2.2 0 0 1 15.4,4ZM6.2,13.2L8.6,13.2A2.2,2.2 0 0 1 10.8,15.4L10.8,17.8A2.2,2.2 0 0 1 8.6,20L6.2,20A2.2,2.2 0 0 1 4,17.8L4,15.4A2.2,2.2 0 0 1 6.2,13.2ZM15.4,13.2L17.8,13.2A2.2,2.2 0 0 1 20,15.4L20,17.8A2.2,2.2 0 0 1 17.8,20L15.4,20A2.2,2.2 0 0 1 13.2,17.8L13.2,15.4A2.2,2.2 0 0 1 15.4,13.2Z",
  share: "M4.5,8.5L19,8.5M15.5,5L19,8.5L15.5,12M19.5,15.5L5,15.5M8.5,12L5,15.5L8.5,19",
  media: "M4.5,6L12,12L4.5,18ZM15.5,6L15.5,18M19.5,6L19.5,18",
  power: "M12,3.5L12,11M7.2,6.5A7.5,7.5 0 1 0 16.8,6.5",
};
export const FONT = '"Instrument Sans", system-ui, sans-serif';

export const TONES = {
  dark: {
    dark: true, canvas: [0.071, 0.071, 0.078], plate: ["#46464c", "#2b2b30", "#1c1c1f"], plateRim: ["rgba(255,255,255,.55)", "rgba(255,255,255,.08)", "rgba(255,255,255,.2)"], stand: ["#38383d", "#1b1b1e"],
    ink: "#ededef", muted: "#a2a2a8", faint: "#6e6e75", accent: "#ee8559", onAccent: "#1c0f08", live: "#62c893", track: "rgba(255,255,255,.14)",
    sky: ["#1c2733", "#6f5a5c", "#e39a66"], sea: ["#5c4e53", "#111920"], sun: "#ffc48f", land: "#0f161c", landFar: "#2b333b", window: "rgba(24,24,28,.94)", windowRim: "rgba(255,255,255,.14)", bar: "rgba(14,14,17,.72)",
    key: ["rgba(255,255,255,.10)", "rgba(255,255,255,.03)"], keyRim: ["rgba(255,255,255,.5)", "rgba(255,255,255,.10)", "rgba(255,255,255,.2)"], paper: "#fbfbfb", module: "#19191b",
  },
  light: {
    dark: false, canvas: [0.941, 0.941, 0.949], plate: ["#ffffff", "#ececef", "#d3d3d9"], plateRim: ["#ffffff", "rgba(0,0,0,.10)", "rgba(0,0,0,.18)"], stand: ["#dcdce1", "#bfbfc6"],
    ink: "#19191b", muted: "#5e5e66", faint: "#83838b", accent: "#b3501f", onAccent: "#ffffff", live: "#24694a", track: "rgba(0,0,0,.12)",
    sky: ["#a9c0cf", "#e2d3c6", "#f7c79d"], sea: ["#c9b7ab", "#7f97a4"], sun: "#fff1dc", land: "#5a6c70", landFar: "#94a5aa", window: "rgba(252,252,253,.95)", windowRim: "rgba(0,0,0,.10)", bar: "rgba(250,250,251,.74)",
    key: ["rgba(255,255,255,.62)", "rgba(255,255,255,.24)"], keyRim: ["#ffffff", "rgba(0,0,0,.09)", "rgba(0,0,0,.14)"], paper: "#ffffff", module: "#19191b",
  },
};

export function rr(x, l, t, w, h, r) { x.beginPath(); x.roundRect(l, t, w, h, Math.min(r, w / 2, h / 2)); }
export function fall(x, l, t, w, h, stops) {
  const g = x.createLinearGradient(l, t, l + w * 0.35, t + h);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g;
}
/** A rim lit from the upper left. */
export function rim(x, l, t, w, h, r, colors, width = 1) {
  const g = x.createLinearGradient(l, t, l + w, t + h);
  g.addColorStop(0, colors[0]); g.addColorStop(0.42, colors[1]); g.addColorStop(1, colors[2]);
  x.strokeStyle = g; x.lineWidth = width; rr(x, l + width / 2, t + width / 2, w - width, h - width, r - width / 2); x.stroke();
}
export function key(x, tone, l, t, w, h, r) {
  x.fillStyle = fall(x, l, t, w, h, tone.key); rr(x, l, t, w, h, r); x.fill();
  rim(x, l, t, w, h, r, tone.keyRim, 0.9);
}
export function text(x, s, px, py, size, color, weight = 400, align = "left") {
  x.font = `${weight} ${size}px ${FONT}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillText(s, px, py);
}
export function fit(x, s, max, size, weight) {
  x.font = `${weight} ${size}px ${FONT}`; const w = x.measureText(s).width; return w > max ? size * max / w : size;
}
export function icon(x, d, l, t, size, color, width = 1.6) {
  x.save(); x.translate(l, t); x.scale(size / 24, size / 24);
  x.strokeStyle = color; x.lineWidth = width; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(new Path2D(d)); x.restore();
}
/** The monitor: a milky plate on a foot. Returns the picture area. */
export function monitor(x, tone, m) {
  const cx = m.x + m.w / 2, neck = m.w * 0.12, foot = m.w * 0.27;
  x.save();
  x.fillStyle = fall(x, cx - neck / 2, m.y + m.h, neck, m.stand, tone.stand);
  x.fillRect(cx - neck / 2, m.y + m.h - 2, neck, m.stand);
  x.fillStyle = fall(x, cx - foot / 2, m.y + m.h + m.stand - 4, foot, 10, [tone.stand[0], tone.stand[1]]);
  rr(x, cx - foot / 2, m.y + m.h + m.stand - 5, foot, Math.max(6, m.w * 0.013), 5); x.fill();
  const under = x.createLinearGradient(0, m.y + m.h, 0, m.y + m.h + m.stand * 0.7);
  under.addColorStop(0, tone.dark ? "rgba(0,0,0,.5)" : "rgba(0,0,0,.2)"); under.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = under; x.fillRect(cx - neck / 2, m.y + m.h, neck, m.stand * 0.7);
  x.shadowColor = tone.dark ? "rgba(0,0,0,.5)" : "rgba(30,30,45,.20)"; x.shadowBlur = 40 * (x.getTransform().a); x.shadowOffsetX = 8 * x.getTransform().a; x.shadowOffsetY = 18 * x.getTransform().a;
  x.fillStyle = fall(x, m.x, m.y, m.w, m.h, tone.plate); rr(x, m.x, m.y, m.w, m.h, m.r); x.fill();
  x.restore();
  rim(x, m.x, m.y, m.w, m.h, m.r, tone.plateRim, 1.2);
  return { x: m.x + m.in, y: m.y + m.in, w: m.w - 2 * m.in, h: m.h - 2 * m.in, r: Math.max(2, m.r - m.in * 0.72) };
}
/** The desktop picture: evening on the shore after dark, morning by day. */
export function shore(x, tone, s) {
  const sea = s.y + s.h * 0.66, g = x.createLinearGradient(0, s.y, 0, sea);
  g.addColorStop(0, tone.sky[0]); g.addColorStop(0.62, tone.sky[1]); g.addColorStop(1, tone.sky[2]);
  x.fillStyle = g; x.fillRect(s.x, s.y, s.w, s.h);
  const sx = s.x + s.w * 0.70, sy = s.y + s.h * 0.55, sr = s.h * 0.115;
  const halo = x.createRadialGradient(sx, sy, sr * 0.8, sx, sy, sr * 5);
  halo.addColorStop(0, tone.dark ? "rgba(255,190,140,.42)" : "rgba(255,240,215,.75)"); halo.addColorStop(1, "rgba(255,200,150,0)");
  x.fillStyle = halo; x.fillRect(s.x, s.y, s.w, s.h);
  x.fillStyle = tone.sun; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill();
  const far = new Path2D(); far.moveTo(s.x + s.w * 0.42, sea);
  far.bezierCurveTo(s.x + s.w * 0.58, sea - s.h * 0.10, s.x + s.w * 0.80, sea - s.h * 0.015, s.x + s.w, sea - s.h * 0.085); far.lineTo(s.x + s.w, sea); far.closePath();
  x.fillStyle = tone.landFar; x.fill(far);
  const w = x.createLinearGradient(0, sea, 0, s.y + s.h);
  w.addColorStop(0, tone.sea[0]); w.addColorStop(1, tone.sea[1]); x.fillStyle = w; x.fillRect(s.x, sea, s.w, s.y + s.h - sea);
  x.fillStyle = tone.sun;
  [[0.034, 1.7, 0.75], [0.066, 1.25, 0.55], [0.098, 0.95, 0.4], [0.132, 0.62, 0.28], [0.168, 0.4, 0.18]].forEach(([dy, k, a]) => { x.globalAlpha = a; const ww = sr * k; rr(x, sx - ww / 2 * 1.4, sea + s.h * dy, ww * 1.4, s.h * 0.009, 9); x.fill(); });
  x.globalAlpha = 1;
  const hx = s.x, land = new Path2D(); land.moveTo(hx, sea + s.h * 0.02); land.lineTo(hx, sea - s.h * 0.22);
  land.bezierCurveTo(hx + s.w * 0.14, sea - s.h * 0.27, hx + s.w * 0.27, sea - s.h * 0.18, hx + s.w * 0.40, sea + s.h * 0.02); land.closePath();
  x.fillStyle = tone.land; x.fill(land);
}
export function windowBox(x, tone, w) {
  x.save(); x.shadowColor = tone.dark ? "rgba(0,0,0,.55)" : "rgba(20,30,40,.28)"; x.shadowBlur = 30 * x.getTransform().a; x.shadowOffsetY = 12 * x.getTransform().a;
  x.fillStyle = tone.window; rr(x, w.x, w.y, w.w, w.h, w.r); x.fill(); x.restore();
  x.strokeStyle = tone.windowRim; x.lineWidth = 0.8; rr(x, w.x + 0.4, w.y + 0.4, w.w - 0.8, w.h - 0.8, w.r); x.stroke();
}
export function arrow(x) {
  x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 5 * x.getTransform().a; x.shadowOffsetY = 1.5 * x.getTransform().a;
  const p = new Path2D("M5 3.2 L5 22.6 L9.9 18 L13.2 25.4 L16.6 23.9 L13.4 16.7 L20 16.3 Z");
  x.fillStyle = "#fff"; x.fill(p); x.shadowColor = "transparent"; x.strokeStyle = "#1b1b1e"; x.lineWidth = 1.3; x.lineJoin = "round"; x.stroke(p);
}
export const colorScheme = matchMedia("(prefers-color-scheme: dark)");
export const tone = () => (colorScheme.matches ? TONES.dark : TONES.light);
