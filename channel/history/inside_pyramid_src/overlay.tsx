const FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const chunks = PT.lines.slice(0, 7).flatMap((l) => {
  const toks = l.text.split(/\s+/), out: { words: { w: string; a: number }[]; a: number; b: number }[] = [];
  let cur: { w: string; a: number }[] = [];
  l.words.forEach((w, i) => { cur.push({ w: toks[i] ?? w.w, a: w.a });
    const end = /[.?!,]$/.test(toks[i] || ""), next = /[.?!,]$/.test(toks[i + 1] || ""), len = cur.map((x) => x.w).join(" ").length;
    const nl = len + 1 + (toks[i + 1] ?? "").length;
    if (i === l.words.length - 1 || (end && len > 5) || nl > 17 || (cur.length >= 3 && !next)) { out.push({ words: cur, a: cur[0].a - 0.04, b: 0 }); cur = []; } });
  out.forEach((o, i) => (o.b = out[i + 1] ? out[i + 1].a : l.speechEnd + 0.22)); return out; });
const txt = (size: number, color: string): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 900, fontSize: size, color, textAlign: "center", WebkitTextStroke: `${size * 0.19}px #000`, paintOrder: "stroke fill", lineHeight: 1.12, letterSpacing: -1 });
export const InsideOverlay: React.FC = () => {
  const sec = useCurrentFrame() / 24, st = stageFor(sec, sec * 30), cam = lookCam(1080, 1920, 1, st.cam.target, st.cam.elev, st.cam.yaw, st.cam.dist, st.cam.zoom ?? 1);
  const cap = chunks.find((c) => sec >= c.a && sec < c.b), last = PT.lines[7];
  const k = (t0: number, d = 0.28) => Math.max(0, Math.min(1, (sec - t0) / d));
  const at = (w: string) => last.words.find((x) => x.w.toLowerCase() === w)!.a - 0.05;
  const btn = (op: number, top: number, label: string, bg: string, color: string) => op > 0 ? <div key={label} style={{ position: "absolute", top: top + 60 * (1 - op), left: 220, width: 640, height: 130, borderRadius: 65, boxSizing: "border-box", background: bg, border: "9px solid #000", display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(0.999, op), fontFamily: FONT, fontWeight: 900, fontSize: 64, color }}>{label}</div> : null;
  return (
    <AbsoluteFill>
      {LABELS.map((l) => { const q = project(cam, l.p[0], l.p[1], l.p[2]); return l.a > 0.01 ? <div key={l.text} style={{ position: "absolute", left: q.x - 540, top: q.y - (l.size ?? 80) * 0.6, width: 1080, opacity: Math.min(0.999, l.a), transform: `scale(${1.35 - 0.35 * l.a})`, ...txt(l.size ?? 80, l.color ?? "#ffe14d") }}>{l.text}</div> : null; })}
      {btn(k(at("like")), 250, "👍  LIKE", "#fff", "#000")}{btn(k(at("share")), 405, "↗  SHARE", "#fff", "#000")}{btn(k(at("subscribe")), 560, "SUBSCRIBE", "#e5342b", "#fff")}
      {cap ? <div style={{ position: "absolute", left: 40, right: 40, bottom: 330, transform: `scale(${0.88 + 0.12 * k(cap.a, 0.1)})`, ...txt(94, "#fff") }}>{cap.words.map((w, i) => { const on = sec >= w.a - 0.03 && !(cap.words[i + 1] && sec >= cap.words[i + 1].a - 0.03); return <span key={i} style={{ display: "inline-block", margin: "0 12px", color: on ? "#ffe14d" : "#fff" }}>{w.w}</span>; })}</div> : null}
    </AbsoluteFill>
  );
};
export const InsidePyramid: React.FC = () => {
  const fr = useCurrentFrame(); const ref = React.useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) drawFrame(fr, makeTarget(1080, 1920, 1), ctx); }, [fr]);
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} /><InsideOverlay /></AbsoluteFill>;
};
export const InsideThumb: React.FC = () => {
  const ref = React.useRef<HTMLCanvasElement>(null), at = NOB + 1.4;
  useLayoutEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) drawFrame(at * 24, makeTarget(1080, 1920, 1), ctx); }, []);
  const st = stageFor(at, at * 30), cam = lookCam(1080, 1920, 1, st.cam.target, st.cam.elev, st.cam.yaw, st.cam.dist, st.cam.zoom ?? 1), q = project(cam, -195, 574, 40);
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: 170, ...txt(168, "#fff") }}>WHAT'S</div><div style={{ position: "absolute", left: 0, width: 1080, top: 345, ...txt(200, "#ffe14d") }}>INSIDE?</div>
    <div style={{ position: "absolute", left: q.x - 540, width: 1080, top: q.y - 125, ...txt(210, "#ffe14d") }}>?</div>
    <div style={{ position: "absolute", left: 110, width: 860, boxSizing: "border-box", top: 1490, background: "#d8261c", border: "11px solid #000", borderRadius: 36, transform: "rotate(-2deg)", padding: "20px 0 26px", ...txt(84, "#fff"), WebkitTextStroke: "0px" }}>NOBODY KNOWS</div>
  </AbsoluteFill>;
};
