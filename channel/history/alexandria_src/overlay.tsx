const FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const chunks = PT.lines.slice(0, 9).flatMap((l) => {
  const toks = l.text.split(/\s+/), out: { words: { w: string; a: number }[]; a: number; b: number }[] = [];
  let cur: { w: string; a: number }[] = [];
  l.words.forEach((w, i) => { cur.push({ w: toks[i] ?? w.w, a: w.a });
    const end = /[.?!,]$/.test(toks[i] || ""), next = /[.?!,]$/.test(toks[i + 1] || ""), len = cur.map((x) => x.w).join(" ").length;
    const nl = len + 1 + (toks[i + 1] ?? "").length;
    if (i === l.words.length - 1 || (end && len > 5) || nl > 17 || (cur.length >= 3 && !next)) { out.push({ words: cur, a: cur[0].a - 0.04, b: 0 }); cur = []; } });
  out.forEach((o, i) => (o.b = out[i + 1] ? out[i + 1].a : l.speechEnd + 0.22)); return out; });
const txt = (size: number, color: string): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 900, fontSize: size, color, textAlign: "center", WebkitTextStroke: `${size * 0.19}px #000`, paintOrder: "stroke fill", lineHeight: 1.12, letterSpacing: -1 });
/** holds the screenshot until the browser has painted this frame's canvas AND captions */
const PaintGate: React.FC = () => {
  const f = useCurrentFrame();
  useLayoutEffect(() => { const h = delayRender("paint " + f); let n = 0; const go = () => { if (++n < 6) requestAnimationFrame(go); else setTimeout(() => continueRender(h), 60); }; requestAnimationFrame(go); }, [f]);
  return null;
};
export const AlexOverlay: React.FC = () => {
  const sec = useCurrentFrame() / 24, st = stageFor(sec, sec * 30); void st;
  const cap = chunks.find((c) => sec >= c.a && sec < c.b), last = PT.lines[9];
  const k = (t0: number, d = 0.28) => Math.max(0, Math.min(1, (sec - t0) / d));
  const at = (w: string) => last.words.find((x) => x.w.toLowerCase() === w)!.a - 0.05;
  const btn = (op: number, top: number, label: string, bg: string, color: string) => op > 0 ? <div key={label} style={{ position: "absolute", top: top + 60 * (1 - op), left: 220, width: 640, height: 130, borderRadius: 65, boxSizing: "border-box", background: bg, border: "9px solid #000", display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(0.999, op), fontFamily: FONT, fontWeight: 900, fontSize: 64, color }}>{label}</div> : null;
  return (
    <AbsoluteFill>
      {LABELS.map((l) => l.a > 0.01 ? <div key={l.text} style={{ position: "absolute", left: (l.x ?? 0.5) * 1080 - 540, top: l.top ?? 215, width: 1080, display: "flex", justifyContent: "center", opacity: Math.min(0.999, l.a), transform: `scale(${1.3 - 0.3 * l.a}) rotate(${l.rot ?? 0}deg)` }}><div style={{ background: l.bg ?? "#fff3d6", border: "8px solid #1b120c", borderRadius: 26, padding: "14px 34px 18px", fontFamily: FONT, fontWeight: 900, fontSize: l.size ?? 70, lineHeight: 1.08, letterSpacing: -1, color: l.color ?? "#1b120c", textAlign: "center", whiteSpace: "pre" }}>{l.text}</div></div> : null)}
      {btn(k(at("like")), 250, "👍  LIKE", "#fff", "#000")}{btn(k(at("share")), 405, "↗  SHARE", "#fff", "#000")}{btn(k(at("subscribe")), 560, "SUBSCRIBE", "#e5342b", "#fff")}
      {cap ? <div style={{ position: "absolute", left: 40, right: 40, bottom: 330, transform: `scale(${0.88 + 0.12 * k(cap.a, 0.1)})`, ...txt(94, "#fff") }}>{cap.words.map((w, i) => { const on = sec >= w.a - 0.03 && !(cap.words[i + 1] && sec >= cap.words[i + 1].a - 0.03); return <span key={i} style={{ display: "inline-block", margin: "0 12px", color: on ? "#ffe14d" : "#fff" }}>{w.w}</span>; })}</div> : null}
    </AbsoluteFill>
  );
};
export const AlexLibrary: React.FC = () => {
  const fr = useCurrentFrame(); const ref = React.useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) drawFrame(fr, makeTarget(1080, 1920, 1), ctx); }, [fr]);
  return <AbsoluteFill style={{ background: "#000" }}><PaintGate /><canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} /><AlexOverlay /></AbsoluteFill>;
};
export const AlexThumb: React.FC = () => {
  const ref = React.useRef<HTMLCanvasElement>(null), at = wt(0, "stolen") + 0.62;
  useLayoutEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) drawFrame(at * 24, makeTarget(1080, 1920, 1), ctx); }, []);
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scale(1.28)", transformOrigin: "50% 74%" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: 0, height: 560, background: "linear-gradient(#123c40 72%, #123c4000)" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: 120, ...txt(150, "#fff") }}>THEY</div><div style={{ position: "absolute", left: 0, width: 1080, top: 270, ...txt(212, "#ffe14d") }}>STOLE IT</div>
    <div style={{ position: "absolute", left: 90, width: 900, boxSizing: "border-box", top: 1590, background: "#d8261c", border: "11px solid #000", borderRadius: 36, transform: "rotate(-2deg)", padding: "18px 0 24px", ...txt(78, "#fff"), WebkitTextStroke: "0px" }}>LIBRARY OF ALEXANDRIA</div>
  </AbsoluteFill>;
};
