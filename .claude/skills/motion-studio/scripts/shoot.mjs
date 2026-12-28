// Renders a page that exposes window.studio = {width,height,fps,duration,ready,seek(t),probe?}. Needs node + playwright.
// node shoot.mjs page.html --stills 6 | --at 0.5,2 | --frames [--fps 30] | --repeat 1.3  [--scale 0.5] [--workers 3] --out dir
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const { chromium } = createRequire("/")("playwright");
const a = process.argv.slice(2), page0 = path.resolve(a[0]), opt = k => { const i = a.indexOf("--" + k); return i < 0 ? null : (a[i + 1] && !a[i + 1].startsWith("--") ? a[i + 1] : true); };
const root = path.dirname(page0), out = path.resolve(opt("out") || "out"), scale = +(opt("scale") || 1); fs.mkdirSync(out, { recursive: true });
const mime = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { const f = path.join(root, path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise(k => srv.listen(0, "127.0.0.1", k));
const br = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function open() { const p = await br.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: scale }); p.on("pageerror", e => console.error("PAGE", e.message)); p.on("console", m => m.type() === "error" && console.error("LOG", m.text()));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(page0)}`); await p.waitForFunction(() => window.studio, null, { timeout: 30000 }); const s = await p.evaluate(async () => { await studio.ready; return { w: studio.width, h: studio.height, fps: studio.fps, d: studio.duration }; }); await p.setViewportSize({ width: s.w, height: s.h }); return [p, s]; }
const shot = async (p, t, f) => { await p.evaluate(async t => { await studio.seek(t); }, t); return p.screenshot({ path: f }); };
const [p, s] = await open(), fps = +(opt("fps") || s.fps); let ts = null;
if (opt("at")) ts = String(opt("at")).split(",").map(Number); else if (opt("stills")) { const n = +opt("stills"); ts = [...Array(n)].map((_, i) => i * (s.d - 1 / fps) / (n - 1)); }
const jobs = ts ? ts.map(t => [t, path.join(out, `t_${t.toFixed(2).padStart(6, "0")}.png`)]) : opt("frames") ? [...Array(Math.round(s.d * fps))].map((_, i) => [i / fps, path.join(out, `f_${String(i).padStart(5, "0")}.png`)]).filter(j => !fs.existsSync(j[1])) : [];
const t0 = Date.now(), W = Math.min(+(opt("workers") || 3), jobs.length || 1), pages = [p]; while (pages.length < W) pages.push((await open())[0]);
let n = 0; await Promise.all(pages.map(async q => { while (n < jobs.length) { const j = jobs[n++]; await shot(q, j[0], j[1] + ".part.png"); fs.renameSync(j[1] + ".part.png", j[1]); } }));
if (jobs.length) console.log(jobs.length, "images,", ((Date.now() - t0) / jobs.length / 1000).toFixed(2), "s each");
if (opt("repeat")) { const t = +opt("repeat"), x = await shot(p, t); await shot(p, 0); console.log("same t twice:", x.equals(await shot(p, t)) ? "identical" : "DIFFERENT"); }
if (opt("probe")) { const d = await p.evaluate(async f => { const r = []; for (let i = 0; i < studio.duration * f; i++) r.push({ t: i / f, ...studio.probe(i / f) }); return { fps: f, hits: studio.hits || [], frames: r }; }, fps); fs.writeFileSync(path.resolve(String(opt("probe"))), JSON.stringify(d)); }
await br.close(); srv.close();
