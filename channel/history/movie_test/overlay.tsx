const FONT = "'DejaVu Sans', Arial, sans-serif";
const HI = new Set(["pyramids", "stones", "workers", "sand", "slide", "bread", "meat", "tombs", "slaves", "not"]);
const chunks = PT.lines.flatMap((l) => {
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
  const cap = chunks.find((c) => sec >= c.a && sec < c.b);
  const k = (t0: number, d = 0.25) => Math.max(0, Math.min(1, (sec - t0) / d));
  const hook = 1 - k(PT.lines[1].start - 0.35);
  const slam = k(PT.lines[3].words.find((w) => w.w.toLowerCase() === "not")!.a - 0.1, 0.18);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 150, background: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 150, background: "#000" }} />
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, opacity: hook, transform: `scale(${1.06 - 0.06 * k(0)})` }}>
        <div style={txt(78, "#fff")}>WHO REALLY BUILT</div>
        <div style={txt(104, "#ffd36b")}>THE PYRAMIDS?</div>
      </div>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, opacity: slam, transform: `scale(${1.5 - 0.5 * slam})` }}>
        <div style={txt(130, "#ff6a4d")}>NOT SLAVES</div>
        <div style={txt(44, "#fff")}>WHAT MOST EVIDENCE SAYS</div>
      </div>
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
