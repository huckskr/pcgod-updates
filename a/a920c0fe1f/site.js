const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const words = JSON.parse(document.getElementById("words")?.textContent || "{}");

// What the visitor holds decides which button comes first. Nothing is sent anywhere.
const ua = navigator.userAgent, android = /Android|iPhone|iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), windows = /Windows NT/i.test(ua);
root.dataset.device = android ? "mobile" : windows ? "windows" : "other";

// The language that was chosen by hand wins from now on.
for (const a of document.querySelectorAll("[data-lang]")) a.addEventListener("click", () => { try { localStorage.setItem("lang", a.dataset.lang); } catch { /* storage is off */ } });

// Hand the address over to the computer.
for (const b of document.querySelectorAll("[data-send]")) b.addEventListener("click", async () => {
  const url = "https://manodei.com", said = b.querySelector("[data-said]") || b;
  try { if (navigator.share) { await navigator.share({ title: "Manodei", url }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); const was = said.textContent; said.textContent = b.dataset.done; setTimeout(() => { said.textContent = was; }, 2400); } catch { location.hash = "download"; }
});

// The ember: where a button was touched, cooling slowly.
addEventListener("pointerdown", (e) => {
  const b = e.target.closest?.(".key"); if (!b) return; const r = b.getBoundingClientRect();
  b.style.setProperty("--ex", `${e.clientX - r.left}px`); b.style.setProperty("--ey", `${e.clientY - r.top}px`);
  b.classList.remove("lit"); void b.offsetWidth; b.classList.add("lit");
}, { passive: true });

// The two glass scenes. Without WebGL the drawn picture stays, and says the same.
async function scenes() {
  const hero = document.getElementById("hero-stage"), pair = document.getElementById("pair-stage"); if (!hero) return;
  const still = (c) => { const s = c.parentElement; s.classList.add("still"); };
  if (!CanvasRenderingContext2D.prototype.roundRect || !window.WebGL2RenderingContext) { still(hero); still(pair); return; }
  await Promise.race([Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 16px "Instrument Sans"`, "Ağış"))), new Promise((r) => setTimeout(r, 1500))]);
  const go = async (canvas, file, name, ...rest) => {
    try { const m = await import(file); canvas.addEventListener("stagelost", () => still(canvas)); const s = m[name](canvas, ...rest); canvas.parentElement.classList.add("ready"); return s; }
    catch (e) { still(canvas); return null; }
  };
  const steps = [...document.querySelectorAll("#steps li")], again = document.getElementById("again");
  const h = await go(hero, words.files.hero, "startHero", words.hero, calm);
  const p = await go(pair, words.files.pair, "startPair", words.pair, calm, (n) => {
    steps.forEach((li, i) => li.classList.toggle("on", n >= 4 || i + 1 === n)); if (again) again.hidden = n < 4 || calm;
  });
  if (p) { if (!calm) document.getElementById("steps").classList.add("told"); again?.addEventListener("click", () => p.play()); }
  if (window.__keep) window.__scenes = { h, p };
}
scenes();

// The phone beside the features shows the one being read.
const rail = document.getElementById("rail");
if (rail) {
  const shots = new Map([...rail.querySelectorAll("[data-shot]")].map((s) => [s.dataset.shot, s]));
  const load = (s) => { for (const e of s?.querySelectorAll("[data-srcset],[data-src]") || []) { if (e.dataset.srcset) { e.srcset = e.dataset.srcset; delete e.dataset.srcset; } if (e.dataset.src) { e.src = e.dataset.src; delete e.dataset.src; } } };
  const list = [...document.querySelectorAll(".feature")], wide = matchMedia("(min-width: 900px)");
  let now = null;
  const show = (id) => { if (now === id) return; now = id; for (const [k, s] of shots) s.classList.toggle("on", k === id); const i = list.findIndex((f) => f.dataset.feature === id); for (const n of [i, i + 1, i - 1]) if (list[n]) load(shots.get(list[n].dataset.feature)); };
  const watch = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) show(e.target.dataset.feature); }, { rootMargin: "-48% 0px -48% 0px" });
  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && wide.matches) { near.disconnect(); show(now || list[0].dataset.feature); list.forEach((f) => watch.observe(f)); } }, { rootMargin: "60% 0px" });
  near.observe(document.getElementById("features")); wide.addEventListener("change", () => near.observe(document.getElementById("features")));
}

// The bar at the top gets its glass once something passes under it.
const bar = document.querySelector(".bar"), mark = document.getElementById("top-mark");
if (bar && mark) new IntersectionObserver((e) => bar.classList.toggle("over", !e[0].isIntersecting)).observe(mark);
