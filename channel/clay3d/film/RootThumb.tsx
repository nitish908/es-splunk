import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Composition, registerRoot, getInputProps } from "remotion";
import { drawFrame } from "./films/trojan-v3";
import { makeTarget } from "./styles/3d/mesh";
const Thumb: React.FC<{ at: number; zoom: number; ox: number; oy: number; text: boolean }> = ({ at, zoom, ox, oy, text }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const ctx = ref.current?.getContext("2d"); if (ctx) drawFrame(at, makeTarget(1080, 1920, 1), ctx); }, [at]);
  const T: React.CSSProperties = { fontFamily: "Inter, DejaVu Sans, Arial, sans-serif", fontWeight: 900, textAlign: "center", paintOrder: "stroke fill", lineHeight: 1.02 };
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(10,6,4,0.62) 0%, rgba(10,6,4,0) 34%, rgba(10,6,4,0) 70%, rgba(10,6,4,0.6) 100%)" }} />
      {text ? <>
        <div style={{ position: "absolute", top: 150, left: 0, right: 0 }}>
          <div style={{ ...T, fontSize: 190, color: "#fff", WebkitTextStroke: "26px #17100b" }}>TROJAN</div>
          <div style={{ ...T, fontSize: 222, color: "#ffd36b", WebkitTextStroke: "28px #17100b" }}>HORSE</div>
        </div>
        <div style={{ position: "absolute", top: 1480, left: 90, right: 90, background: "#c8341f", border: "10px solid #17100b", borderRadius: 34, transform: "rotate(-2deg)", padding: "26px 0 30px" }}>
          <div style={{ ...T, fontSize: 88, color: "#fff", whiteSpace: "nowrap" }}>GIFT… OR TRAP?</div>
        </div>
      </> : null}
    </AbsoluteFill>
  );
};
const p = getInputProps() as { at?: number; zoom?: number; ox?: number; oy?: number; text?: boolean };
const R: React.FC = () => <Composition id="thumb" component={Thumb} durationInFrames={1} fps={10} width={1080} height={1920} defaultProps={{ at: p.at ?? 38, zoom: p.zoom ?? 1, ox: p.ox ?? 540, oy: p.oy ?? 960, text: p.text ?? false }} />;
registerRoot(R);
