const FONT = "'DejaVu Sans', Arial, sans-serif";
const HI = new Set(["pyramids", "stones", "sand", "slide", "bread", "meat", "tombs", "slaves", "not", "bakeries", "bones", "khufu", "friends", "duty", "town", "like", "share", "subscribe"]);
const chunks = PT.lines.slice(0, 7).flatMap((l) => {
  const toks = l.text.split(/\s+/), out: { words: typeof l.words; a: number; b: number }[] = [];
  let cur: typeof l.words = [];
  l.words.forEach((w, i) => {
    cur.push(w);
    const punct = /[.?!,]$/.test(toks[i] || ""), left = l.words.length - 1 - i;
    if (left === 0 || (punct && cur.length >= 3) || (cur.length >= 4 && left > 1 && !["the", "to", "a", "and", "of", "so", "were"].includes(w.w.toLowerCase()))) { out.push({ words: cur, a: cur[0].a - 0.05, b: 0 }); cur = []; }
  });
  out.forEach((o, i) => (o.b = out[i + 1] ? out[i + 1].a : l.end + 0.4));
  return out;
});
const txt = (size: number, color: string): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 900, fontSize: size, color, textAlign: "center", WebkitTextStroke: `${size * 0.15}px #17100b`, paintOrder: "stroke fill", lineHeight: 1.14 });
const PyrOverlay: React.FC = () => {
  const sec = useCurrentFrame() / 15;
  const L = PT.lines;
  const cap = chunks.find((c) => sec >= c.a && sec < c.b);
  const k = (t0: number, d = 0.25) => Math.max(0, Math.min(1, (sec - t0) / d));
  const at = (li: number, w: string) => L[li].words.find((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === w)?.a ?? L[li].start;
  const win = (a: number, b: number) => k(a) * (1 - k(b - 0.25));
  const panel = (op: number, top: number, children: React.ReactNode, bg = "rgba(23,16,11,0.88)") =>
    op > 0 ? <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${1.12 - 0.12 * op})` }}><div style={{ background: bg, borderRadius: 30, padding: "18px 40px 22px", maxWidth: 960 }}>{children}</div></div> : null;
  const hook = 1 - k(L[1].start - 0.35);
  const slamAt = at(6, "not") - 0.1, slam = win(slamAt, at(6, "organised") - 0.1);
  const btn = (op: number, top: number, label: string, bg: string, color: string) => op > 0 ? (
    <div style={{ position: "absolute", top: top + 60 * (1 - op), left: 220, right: 220, height: 130, borderRadius: 65, background: bg, border: "9px solid #17100b", display: "flex", alignItems: "center", justifyContent: "center", opacity: op, fontFamily: FONT, fontWeight: 900, fontSize: 64, color }}>{label}</div>) : null;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 150, background: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 150, background: "#000" }} />
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, opacity: hook }}>
        <div style={txt(78, "#fff")}>WHO REALLY BUILT</div>
        <div style={txt(104, "#ffd36b")}>THE PYRAMIDS?</div>
      </div>
      {panel(win(L[1].start, at(1, "evidence") - 0.15), 230, <div style={txt(66, "#ff6a4d")}>THE POPULAR MYTH</div>)}
      {panel(win(at(1, "evidence") - 0.15, L[2].start - 0.15), 230, <div style={txt(70, "#ffd36b")}>WHAT WAS FOUND?</div>)}
      {panel(win(at(2, "giza"), L[3].start - 0.15), 230, <><div style={txt(68, "#fff")}>GIZA, EGYPT</div><div style={txt(52, "#ffd36b")}>THE WORKERS' TOWN</div></>)}
      {panel(win(at(3, "wetting") - 0.2, L[4].start - 0.15), 230, <div style={txt(58, "#fff")}>WET SAND = LESS DRAG</div>)}
      {panel(win(at(4, "friends") - 0.35, L[5].start - 0.15), 250, <><div style={{ ...txt(38, "#5a2a12"), WebkitTextStroke: "0px transparent" }}>PAINTED GANG NAME</div><div style={{ ...txt(62, "#8c1f12"), WebkitTextStroke: "0px transparent", whiteSpace: "nowrap" }}>“FRIENDS OF KHUFU”</div></>, "#e8cc92")}
      {panel(win(at(5, "buried") - 0.2, L[6].start - 0.15), 230, <div style={txt(56, "#fff")}>TOMBS BY THE PYRAMIDS</div>)}
      {slam > 0 ? <div style={{ position: "absolute", top: 230, left: 0, right: 0, opacity: slam, transform: `scale(${1.5 - 0.5 * k(slamAt, 0.18)})` }}><div style={txt(130, "#ff6a4d")}>NOT SLAVES</div><div style={txt(44, "#fff")}>WHAT MOST EVIDENCE SAYS</div></div> : null}
      {btn(k(at(7, "like") - 0.05, 0.3), 320, "👍  LIKE", "#fff", "#17100b")}
      {btn(k(at(7, "share") - 0.05, 0.3), 480, "↗  SHARE", "#fff", "#17100b")}
      {btn(k(at(7, "subscribe") - 0.05, 0.3), 640, "SUBSCRIBE", "#c8341f", "#fff")}
      {cap ? (
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 330, ...txt(70, "#fff"), textTransform: "uppercase" }}>
          {cap.words.map((w, i) => <span key={i} style={{ display: "inline-block", margin: "0 14px", color: HI.has(w.w.toLowerCase().replace(/[^a-z]/g, "")) ? "#ffd36b" : "#fff", opacity: sec >= w.a - 0.03 ? 1 : 0.5 }}>{w.w}</span>)}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
export const PyramidMovie: React.FC = () => {
  const fr = useCurrentFrame();
  const ref = React.useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) drawFrame(fr, makeTarget(1080, 1920, 1), ctx); }, [fr]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      <PyrOverlay />
    </AbsoluteFill>
  );
};
