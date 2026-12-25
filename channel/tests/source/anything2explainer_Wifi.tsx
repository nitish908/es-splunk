import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {Fonts, DotFieldBg} from './common';
import {PURPLE, PURPLE_LIGHT, ORANGE, WHITE, GREY, GLOW_PURPLE, TEXT_GLOW} from './ui';
import {SCENES, CAPS, TOTAL} from './data';

const FONT = "'Noto Sans SC','Inter',sans-serif";
const ease = Easing.out(Easing.cubic);
const useIn = (delay = 0, len = 18) => {
  const n = useCurrentFrame();
  return interpolate(n - delay, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};
const Title: React.FC<{a: string; b?: string}> = ({a, b}) => {
  const k = useIn(2, 16);
  return (
    <div style={{position: 'absolute', top: 70, left: 0, width: 1280, textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 40}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: WHITE, textShadow: TEXT_GLOW, letterSpacing: 1}}>
      {a} {b ? <span style={{color: PURPLE_LIGHT, textShadow: '0 0 24px rgba(102,45,248,.9)'}}>{b}</span> : null}
    </div>
  );
};
const line = {stroke: WHITE, strokeWidth: 4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const Phone: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => (
  <svg style={{position: 'absolute', left: x, top: y, opacity: k, filter: 'drop-shadow(0 0 6px rgba(255,255,255,.5))'}} width="90" height="160" viewBox="0 0 60 110"><rect x="4" y="4" width="52" height="102" rx="10" {...line}/><rect x="12" y="16" width="36" height="66" rx="3" {...line} stroke={PURPLE_LIGHT}/><circle cx="30" cy="94" r="3" fill={WHITE}/></svg>
);
const Router: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => (
  <svg style={{position: 'absolute', left: x, top: y, opacity: k, filter: 'drop-shadow(0 0 6px rgba(255,255,255,.5))'}} width="220" height="120" viewBox="0 0 220 120"><line x1="50" y1="60" x2="30" y2="8" {...line}/><line x1="170" y1="60" x2="190" y2="8" {...line}/><rect x="8" y="58" width="204" height="52" rx="12" {...line}/><circle cx="50" cy="84" r="6" fill={ORANGE}/><circle cx="80" cy="84" r="6" fill={WHITE}/><circle cx="110" cy="84" r="6" fill={WHITE}/></svg>
);
const Globe: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => (
  <svg style={{position: 'absolute', left: x, top: y, opacity: k, filter: 'drop-shadow(0 0 6px rgba(255,255,255,.5))'}} width="140" height="140" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" {...line}/><ellipse cx="60" cy="60" rx="22" ry="52" {...line}/><line x1="8" y1="60" x2="112" y2="60" {...line}/></svg>
);
const Waves: React.FC<{x: number; y: number; flip?: boolean}> = ({x, y, flip}) => {
  const n = useCurrentFrame();
  return (
    <svg style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined}} width="150" height="200" viewBox="0 0 160 200" fill="none" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const ph = ((n / 24 + i / 3) % 1);
        return <path key={i} d={`M${40 + i * 30} ${70 - i * 20} Q${60 + i * 45} 100 ${40 + i * 30} ${130 + i * 20}`} stroke={PURPLE_LIGHT} strokeWidth={10} opacity={1 - ph * 0.8} style={{filter: 'drop-shadow(0 0 8px rgba(102,45,248,.9))'}}/>;
      })}
    </svg>
  );
};
const Label: React.FC<{t: string; x: number; y: number; c?: string; s?: number; d?: number}> = ({t, x, y, c = PURPLE_LIGHT, s = 40, d = 20}) => {
  const k = useIn(d, 14);
  return <div style={{position: 'absolute', left: x, top: y, width: 1280 - 2 * x, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: s, color: c, opacity: k, transform: `scale(${0.85 + 0.15 * k})`, textShadow: '0 0 20px rgba(102,45,248,.7)'}}>{t}</div>;
};
const Packet: React.FC<{from: number; to: number; y: number; t: string; start: number; len: number; color?: string}> = ({from, to, y, t, start, len, color = ORANGE}) => {
  const n = useCurrentFrame();
  const u = interpolate(n - start, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  return <div style={{position: 'absolute', left: from + (to - from) * u, top: y, padding: '8px 20px', background: color, color: '#000', fontFamily: FONT, fontWeight: 900, fontSize: 30, borderRadius: 10, opacity: n >= start ? 1 : 0, boxShadow: '0 0 20px rgba(240,95,65,.7)'}}>{t}</div>;
};
const Bar: React.FC<{label: string; p: number; y: number; d: number; c: string}> = ({label, p, y, d, c}) => {
  const k = useIn(d, 24);
  return (
    <div style={{position: 'absolute', left: 300, top: y, fontFamily: FONT}}>
      <div style={{color: WHITE, fontSize: 30, fontWeight: 700, marginBottom: 6, opacity: k}}>{label}</div>
      <div style={{width: 680, height: 38, border: `3px solid ${WHITE}`, borderRadius: 8}}><div style={{width: 674 * p * k, height: '100%', background: c, boxShadow: c === PURPLE ? GLOW_PURPLE : undefined, borderRadius: 4}}/></div>
    </div>
  );
};
const S0 = () => (<><Title a="HOW DOES" b="WIFI WORK?"/><Phone x={380} y={250} k={useIn(10)}/><Router x={720} y={290} k={useIn(18)}/><Label t="?" x={0} y={230} s={140} c={ORANGE} d={26}/></>);
const S1 = () => (<><Title a="IT'S JUST" b="RADIO"/><Phone x={250} y={260} k={useIn(8)}/><Waves x={380} y={240}/><Router x={820} y={290} k={useIn(14)}/><Label t="radio waves" x={0} y={480} d={26}/></>);
const S2 = () => (<><Title a="THE ROUTER" b="LISTENS"/><Router x={230} y={290} k={useIn(8)}/><Waves x={560} y={240} flip/><Phone x={880} y={260} k={useIn(14)}/><Label t="01101" x={0} y={170} c={ORANGE} d={30}/><Label t="back into data" x={0} y={480} d={40}/></>);
const S3 = () => (<><Title a="NEXT:" b="THE CABLE"/><Router x={200} y={300} k={useIn(8)}/><Globe x={940} y={290} k={useIn(14)}/><div style={{position: 'absolute', left: 440, top: 372, width: 480, height: 5, background: WHITE, boxShadow: '0 0 10px rgba(255,255,255,.6)'}}/><Packet from={440} to={870} y={346} t="GET" start={24} len={70}/><Label t="cable" x={0} y={470} d={20}/></>);
const S4 = () => (<><Title a="AND BACK" b="AGAIN"/><Globe x={200} y={290} k={useIn(8)}/><Router x={860} y={300} k={useIn(14)}/><div style={{position: 'absolute', left: 360, top: 372, width: 500, height: 5, background: WHITE}}/><Packet from={800} to={360} y={346} t="page" start={20} len={60} color={PURPLE_LIGHT}/><Label t="0.3 s" x={0} y={440} c={ORANGE} s={130} d={50}/></>);
const S5 = () => (<><Title a="DISTANCE" b="MATTERS"/><Bar label="Next to the router" p={1} y={190} d={8} c={PURPLE}/><Bar label="Two rooms away" p={0.5} y={320} d={22} c={PURPLE_LIGHT}/><Bar label="Far away" p={0.15} y={450} d={36} c={GREY}/></>);
const S6 = () => (<><Label t="WiFi =" x={0} y={170} c={WHITE} s={110} d={6}/><Label t="INVISIBLE RADIO" x={0} y={320} s={110} d={20}/></>);
const COMPS = [S0, S1, S2, S3, S4, S5, S6];
const Sub: React.FC = () => {
  const n = useCurrentFrame() + 1;
  const live = CAPS.filter((c) => c.from <= n && n <= c.to);
  const c = live[live.length - 1];
  if (!c) return null;
  const st = '-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 0 8px #000';
  return <div style={{position: 'absolute', left: 0, bottom: 38, width: 1280, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: WHITE, textShadow: st}}>{c.text}</div>;
};
export const WifiVideo: React.FC = () => {
  const n = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fonts />
      <Audio src={staticFile('assets/wifi/audio.wav')} />
      <DotFieldBg specs={[]} />
      {SCENES.map((s, i) => {
        const C = COMPS[i];
        return <Sequence key={i} from={s.from} durationInFrames={s.dur}><C /></Sequence>;
      })}
      <Sub />
      <div style={{position: 'absolute', right: 24, top: 18, fontFamily: FONT, fontSize: 18, color: GREY, opacity: 0.8}}>visual template: anything2explainer (noncommercial test)</div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: 1280 * (n / TOTAL), background: PURPLE_LIGHT}}/>
    </AbsoluteFill>
  );
};
