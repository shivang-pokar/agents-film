import React from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { AudioLines, Box, Circle, Clapperboard, Film as FilmIcon, Grid3x3, MoonStar, Pause, Play, Scissors, SkipBack, SkipForward, SlidersHorizontal, Sparkles, Sun, Type, Zap } from "lucide-react";
import { map } from "./kit/motion";
import type { Clip, Config, Plan } from "./types";

// The "agents editing" screen. Our own drawn editor (not a copy of a real app).
// Every time value comes from plan.json, which scripts/build.py writes together with the sound.

const { fontFamily: MONO } = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: NUNITO } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
export const FPS = 60;
const LINE = "#25315A", TXT = "#EEF2FF", MUTE = "#8A94B8", INK = "#1B2A5C", PANEL = "#0D1636", DEEP = "#081027";
const AMBER = "#F6B23E", RED = "#D2402C";
const io = Easing.inOut(Easing.cubic);
type P = { x: number; y: number };

export const createScreen = (PLAN: Plan, cfg: Config, Film: React.FC<{ t: number }>): React.FC => {
const cover = (i: number) => staticFile(`${cfg.slug}/c${i % 12}.jpg`);
const PLAY_T = PLAN.play, END = PLAN.play - 0.2;
const TALL = cfg.shape === "tall";
const FW = TALL ? 1080 : 1920, FH = TALL ? 1920 : 1080;
const VIEW = TALL ? { x: 746, y: 52, w: 309 } : { x: 412, y: 52, w: 976 };
const FULL = TALL ? { x: 656, y: 0, w: 608 } : { x: 0, y: 0, w: 1920 };
const PLAY_BTN: P = { x: 900, y: 617 };

// ---------- where things come from ----------
const binXY = (i: number) => ({ x: 14 + (i % 4) * 94, y: 92 + Math.floor(i / 4) * 74, w: 86, h: 66 });
const fxXY = (i: number) => ({ x: 14 + (i % 2) * 188, y: 350 + Math.floor(i / 2) * 46, w: 180, h: 38 });
const sndXY = (i: number) => ({ x: 14 + i * 94, y: 568, w: 86, h: 50 });
const srcOf = (c: Clip) => (c.src === "bin" ? binXY(c.s) : c.src === "fx" ? fxXY(c.s) : sndXY(c.s));

const bez = (a: P, m: P, b: P, u: number): P => ({ x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * m.x + u * u * b.x, y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * m.y + u * u * b.y });

// ---------- agents: grab from a panel, carry, drop ----------
const TASKS = PLAN.agents.map((_, a) => {
  let prev = 0.35;
  return PLAN.clips.filter((c) => c.a === a).sort((p, q) => p.t - q.t).map((c) => {
    const gap = c.t - prev;
    const carry = Math.min(0.62, gap * 0.62);
    const go = Math.min(0.42, gap - carry);
    prev = c.t;
    return { c, grab: c.t - carry, go: c.t - carry - go };
  });
});
const TASK_OF = new Map(TASKS.flat().map((k) => [k.c, k]));
const home = (a: number): P => ({ x: 450 + (a % 4) * 235 + (Math.floor(a / 4) % 2) * 60, y: 120 + Math.floor(a / 4) * 145 + (a % 2) * 34 });
const drop = (c: Clip): P => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 });
const src = (c: Clip): P => { const s = srcOf(c); return { x: s.x + s.w / 2, y: s.y + s.h / 2 }; };
const carryPos = (c: Clip, t: number): P => {
  const k = TASK_OF.get(c)!;
  const a = src(c), b = drop(c);
  const m = { x: (a.x + b.x) / 2 + c.bend * 260 + 160, y: 170 + c.bend * 150 };
  return bez(a, m, b, map(t, k.grab, c.t, 0, 1, io));
};
const WHEELS: P[] = [{ x: 1486, y: 146 }, { x: 1656, y: 146 }, { x: 1826, y: 146 }];
const wheelDot = (i: number, t: number): P => {
  const amp = 30 * map(t, 0.8 + i * 0.5, 1.6 + i * 0.5) * (1 - 0.4 * map(t, END - 0.9, END));
  const ph = t * (3.1 + i * 0.7) + i * 2;
  return { x: WHEELS[i].x + Math.cos(ph) * amp, y: WHEELS[i].y + Math.sin(ph * 1.3) * amp };
};
const faderY = (i: number, t: number) => 560 - 96 * map(t, 0.6 + i * 0.25, 1.6 + i * 0.25, 0.1, 0.62, io) + Math.sin(t * (3 + i) + i * 1.7) * 16 * map(t, 1, 2);
const faderX = (i: number) => 1452 + i * 100;

const work = (a: number, t: number): P => {
  if (a === 12 || a === 13) {
    const hop = t * 1.35, i0 = Math.floor(hop), u = io(Math.min(1, (hop - i0) * 2.6));
    const at = (n: number): P => (a === 12 ? wheelDot(((n % 3) + 3) % 3, t) : { x: faderX(((n * 2) % 5 + 5) % 5), y: faderY(((n * 2) % 5 + 5) % 5, t) });
    const p = at(i0 - 1), q = at(i0);
    return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u };
  }
  let from = home(a);
  for (const k of TASKS[a]) {
    if (t < k.go) return { x: from.x + Math.sin(t * 5 + a) * 5, y: from.y + Math.cos(t * 4 + a) * 5 };
    const s = src(k.c);
    if (t < k.grab) return bez(from, { x: (from.x + s.x) / 2, y: Math.min(from.y, s.y) - 60 }, s, io((t - k.go) / Math.max(0.001, k.grab - k.go)));
    if (t < k.c.t) return carryPos(k.c, t);
    from = drop(k.c);
  }
  return from;
};
const agentPos = (a: number, t: number): P => {
  const g = map(t, PLAY_T - 0.32 + (a % 5) * 0.012, PLAY_T - 0.02, 0, 1, io);
  const intro = map(t, 0.05 + a * 0.02, 0.45 + a * 0.02, 0, 1, Easing.out(Easing.cubic));
  const w = work(a, t);
  const ang = (a / 14) * Math.PI * 2;
  const ring = { x: PLAY_BTN.x + Math.cos(ang) * 330, y: PLAY_BTN.y + Math.sin(ang) * 170 };
  const p = { x: w.x + (ring.x - w.x) * g, y: w.y + (ring.y - w.y) * g };
  const s = { x: 960 + Math.cos(ang) * 1300, y: 540 + Math.sin(ang) * 900 };
  return { x: s.x + (p.x - s.x) * intro, y: s.y + (p.y - s.y) * intro };
};

const Cursor: React.FC<{ a: number; t: number }> = ({ a, t }) => {
  const { name, c } = PLAN.agents[a];
  const p = agentPos(a, t);
  const trail = new Array(9).fill(0).map((_, i) => agentPos(a, t - i * 0.014));
  const press = TASKS[a].some((k) => t >= k.grab && t < k.c.t) || Math.abs(t - PLAY_T) < 0.06;
  const dark = ["#FFD84D", "#F6B23E", "#7BC043", "#35C27A"].includes(c);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {trail.slice(1).map((q, i) => <line key={i} x1={trail[i].x} y1={trail[i].y} x2={q.x} y2={q.y} stroke={c} strokeWidth={9 - i} strokeLinecap="round" opacity={0.55 * (1 - i / 8)} />)}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${p.x}px, ${p.y}px) scale(${press ? 0.92 : 1})`, transformOrigin: "0 0" }}>
        <svg width={30} height={34} viewBox="0 0 30 34" style={{ position: "absolute", left: -2, top: -2 }}><path d="M3 2L26 17L15 19.5L9 30Z" fill="#fff" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" /></svg>
        <div style={{ position: "absolute", ...(p.x > 1740 ? { right: 4 } : { left: 22 }), top: 24, background: c, color: dark ? INK : "#fff", border: `3px solid ${INK}`, boxShadow: `3px 3px 0 ${INK}, 0 0 22px ${c}66`, borderRadius: 12, padding: "2px 12px 4px", fontFamily: NUNITO, fontWeight: 900, fontSize: 19, whiteSpace: "nowrap" }}>{name}</div>
      </div>
    </>
  );
};

// ---------- clips ----------
const Wave: React.FC<{ w: number; h: number; seed: number; c: string }> = ({ w, h, seed, c }) => {
  const n = Math.max(4, Math.floor(w / 5));
  return <svg width={w} height={h} style={{ display: "block" }}>{new Array(n).fill(0).map((_, i) => {
    const v = (0.25 + 0.75 * Math.abs(Math.sin(i * 0.9 + seed) * Math.sin(i * 0.23 + seed * 2))) * h * 0.86;
    return <rect key={i} x={i * 5 + 1} y={(h - v) / 2} width={3} height={v} rx={1.5} fill={c} />;
  })}</svg>;
};
const ClipFace: React.FC<{ c: Clip; w: number; h: number }> = ({ c, w, h }) => (
  <div style={{ position: "absolute", inset: 0, background: c.c, borderRadius: 7, overflow: "hidden", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.28)" }}>
    {c.src === "bin" ? (
      <div style={{ display: "flex", height: "100%", padding: 3, gap: 2, boxSizing: "border-box" }}>
        {new Array(Math.max(1, Math.round(w / 74))).fill(0).map((_, i) => <Img key={i} src={cover(c.s)} style={{ flex: 1, minWidth: 0, height: "100%", objectFit: "cover", objectPosition: "50% 42%", borderRadius: 4 }} />)}
      </div>
    ) : c.src === "snd" ? <Wave w={w} h={h} seed={c.x} c="rgba(214,255,232,.85)" /> : (
      <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 17, color: "#fff", padding: "0 10px", lineHeight: `${h - 2}px`, whiteSpace: "nowrap" }}>{c.label}</div>
    )}
  </div>
);
const Landed: React.FC<{ c: Clip; t: number }> = ({ c, t }) => {
  if (t < c.t) return null;
  const fl = 1 - map(t, c.t, c.t + 0.3);
  return <div style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: c.h, transform: `scale(${1 + 0.1 * fl}, ${1 + 0.35 * fl})`, zIndex: fl > 0 ? 2 : 1, boxShadow: fl > 0 ? `0 0 ${40 * fl}px ${PLAN.agents[c.a].c}` : "none", borderRadius: 7 }}><ClipFace c={c} w={c.w} h={c.h} /><div style={{ position: "absolute", inset: 0, borderRadius: 7, background: "#fff", opacity: fl * 0.75 }} /></div>;
};
const Flying: React.FC<{ c: Clip; t: number }> = ({ c, t }) => {
  const k = TASK_OF.get(c)!;
  if (t < k.grab || t >= c.t) return null;
  const s = srcOf(c);
  const one = (tt: number, op: number, key: number) => {
    const u = map(tt, k.grab, c.t, 0, 1, io), arc = Math.sin(u * Math.PI), p = carryPos(c, tt);
    const w0 = s.w + (c.w - s.w) * u, z = 1 + (Math.max(1, Math.min(c.big, 430 / w0)) - 1) * arc, w = w0 * z, h = (s.h + (c.h - s.h) * u) * z;
    return <div key={key} style={{ position: "absolute", left: p.x - w / 2, top: p.y - h / 2, width: w, height: h, opacity: op, transform: `perspective(900px) rotateZ(${c.rot * arc}deg) rotateY(${c.rot * 2.4 * arc}deg)`, borderRadius: 7, boxShadow: key === 0 ? `0 0 0 2.5px ${PLAN.agents[c.a].c}, 0 18px 50px rgba(0,0,0,.5)` : "none" }}><ClipFace c={c} w={w} h={h} /></div>;
  };
  // sub-frame ghosts stand in for motion blur
  return <>{[5, 4, 3, 2, 1].map((g) => one(Math.max(k.grab, t - g * 0.008), 0.17, g))}{one(t, 0.93, 0)}</>;
};

// ---------- panels ----------
const FX: [string, React.ReactNode][] = [["Glow", <Sun />], ["3D text", <Type />], ["Night sky", <MoonStar />], ["Zoom punch", <Zap />], ["3D card", <Box />], ["Sparkle", <Sparkles />], ["Grid floor", <Grid3x3 />], ["Hard cut", <Scissors />]];
const H: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; right?: string }> = ({ x, y, w, children, right }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: "space-between", fontFamily: NUNITO, fontWeight: 800, fontSize: 18, color: TXT }}><span>{children}</span><span style={{ color: MUTE, fontWeight: 700 }}>{right}</span></div>
);
const Box2: React.FC<{ x: number; y: number; w: number; h: number; bg?: string }> = ({ x, y, w, h, bg = PANEL }) => <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: bg, border: `1.5px solid ${LINE}`, boxSizing: "border-box" }} />;

const Editor: React.FC<{ t: number }> = ({ t }) => {
  const landed = PLAN.clips.filter((c) => c.t <= t);
  const done = landed.length / PLAN.clips.length;
  const busy = PLAN.clips.filter((c) => t >= c.t && t < c.t + 0.18);
  const used = (kind: string, i: number) => TASKS.flat().some((k) => k.c.src === kind && k.c.s === i && t >= k.grab - 0.04 && t < k.grab + 0.16);
  const headX = 172 + 1724 * map(t, 0.8, END, 0, 1, Easing.inOut(Easing.quad));
  const fr = Math.floor(map(t, 0.8, END, 0, cfg.filmLen, Easing.inOut(Easing.quad)) * 60);
  const tc = `00:00:${String(Math.floor(fr / 60)).padStart(2, "0")}:${String(fr % 60).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ background: DEEP }}>
      <Box2 x={0} y={0} w={1920} h={44} />
      <div style={{ position: "absolute", left: 18, top: 9, fontFamily: NUNITO, fontWeight: 800, fontSize: 18, color: MUTE, display: "flex", gap: 26 }}><span style={{ color: TXT }}>Clips</span><span>Effects</span><span>Sounds</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 7, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: NUNITO, fontWeight: 800, fontSize: 19, color: TXT }}>{cfg.title}<span style={{ background: "#fff", color: INK, borderRadius: 20, padding: "1px 14px 3px", fontWeight: 900, fontSize: 17 }}>{PLAN.agents.length} agents</span></div>
      <div style={{ position: "absolute", right: 18, top: 9, fontFamily: NUNITO, fontWeight: 800, fontSize: 18, color: MUTE, display: "flex", gap: 26 }}><span style={{ color: TXT }}>Colour</span><span style={{ color: TXT }}>Mixer</span><span>Export</span></div>

      <Box2 x={0} y={44} w={400} h={590} />
      <H x={14} y={58} w={372} right="12">Clips</H>
      {new Array(12).fill(0).map((_, i) => { const b = binXY(i), on = used("bin", i); return <Img key={i} src={cover(i)} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, objectFit: "cover", objectPosition: "50% 42%", borderRadius: 7, outline: on ? `4px solid ${AMBER}` : `1.5px solid ${LINE}`, transform: `scale(${on ? 1.1 : 1})` }} />; })}
      <H x={14} y={318} w={372}>Effects</H>
      {FX.map(([n, ic], i) => { const b = fxXY(i), on = used("fx", i); return <div key={n} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", borderRadius: 9, background: on ? "#fff" : "#18244F", color: on ? INK : TXT, display: "flex", alignItems: "center", gap: 10, padding: "0 12px", fontFamily: NUNITO, fontWeight: 800, fontSize: 17 }}>{React.cloneElement(ic as React.ReactElement<any>, { size: 20, color: on ? RED : AMBER, strokeWidth: 2.4 })}{n}</div>; })}
      <H x={14} y={536} w={372}>Sounds</H>
      {[0, 1, 2, 3].map((i) => { const b = sndXY(i), on = used("snd", i); return <div key={i} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 7, overflow: "hidden", background: on ? "#35C27A" : "#14533A" }}><Wave w={b.w} h={b.h} seed={i * 3.3} c="#C9F7DC" /></div>; })}

      <Box2 x={404} y={44} w={992} h={590} bg="#050A1C" />
      <div style={{ position: "absolute", left: 412, top: 603, width: 976, height: 30, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, color: TXT }}>
        <span style={{ position: "absolute", left: 6, fontFamily: MONO, fontWeight: 700, fontSize: 16, color: AMBER }}>{tc}</span>
        <SkipBack size={19} />{t >= PLAY_T ? <Pause size={24} /> : <Play size={24} fill={TXT} />}<SkipForward size={19} />
        <span style={{ position: "absolute", right: 6, fontFamily: MONO, fontWeight: 500, fontSize: 16, color: MUTE }}>{TALL ? "9:16" : "16:9"} · 60 fps</span>
      </div>

      <Box2 x={1400} y={44} w={520} h={590} />
      <H x={1416} y={52} w={488}>Colour</H>
      {["Shadows", "Mids", "Lights"].map((n, i) => { const w = WHEELS[i], d = wheelDot(i, t); return <React.Fragment key={n}>
        <div style={{ position: "absolute", left: w.x - 60, top: w.y - 60, width: 120, height: 120, borderRadius: 99, background: "conic-gradient(#ff4d4d,#ffd84d,#4dff7c,#4dd8ff,#5b6bff,#ff4dd8,#ff4d4d)" }} /><div style={{ position: "absolute", left: w.x - 49, top: w.y - 49, width: 98, height: 98, borderRadius: 99, background: DEEP }} />
        <div style={{ position: "absolute", left: w.x - 49, top: w.y - 1, width: 98, height: 1.5, background: LINE }} /><div style={{ position: "absolute", left: w.x - 1, top: w.y - 49, width: 1.5, height: 98, background: LINE }} />
        <Circle size={18} color="#fff" fill={AMBER} strokeWidth={3} style={{ position: "absolute", left: d.x - 9, top: d.y - 9 }} />
        <div style={{ position: "absolute", left: w.x - 60, width: 120, top: 212, textAlign: "center", fontFamily: NUNITO, fontWeight: 700, fontSize: 15, color: MUTE }}>{n}</div>
      </React.Fragment>; })}
      <div style={{ position: "absolute", left: 1416, top: 246, width: 488, height: 132, background: DEEP, borderRadius: 8, overflow: "hidden" }}>
        <svg width={488} height={132}>{["#FF5C5C", "#4BE08A", "#5C8BFF"].map((c, k) => <g key={c} opacity={0.85}>{new Array(48).fill(0).map((_, i) => { const v = 8 + 92 * done * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.31 + k + t * 2.4) * Math.cos(i * 0.13 + t * 1.3 + k * 2))); return <rect key={i} x={10 + k * 160 + i * 3.05} y={122 - v} width={2.2} height={v * 0.8} fill={c} />; })}</g>)}</svg>
      </div>
      <H x={1416} y={390} w={488}>Mixer</H>
      {["Voice", "SFX", "Music", "Beat", "Master"].map((n, i) => { const x = faderX(i), y = faderY(i, t), lv = Math.min(1, map(t, 1, 2.2) * (0.35 + 0.35 * Math.abs(Math.sin(t * (9 + i * 2) + i)) + busy.length * 0.12)); return <React.Fragment key={n}>
        <div style={{ position: "absolute", left: x - 2, top: 430, width: 4, height: 150, background: LINE, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: x + 24, top: 430, width: 12, height: 150, background: DEEP, borderRadius: 4, overflow: "hidden" }}><div style={{ position: "absolute", inset: 0, background: "linear-gradient(#FF5C5C,#FFD84D 28%,#35C27A 55%)", clipPath: `inset(${(1 - lv) * 100}% 0 0 0)` }} /></div>
        <div style={{ position: "absolute", left: x - 17, top: y - 11, width: 34, height: 22, borderRadius: 6, background: "#fff", border: `3px solid ${INK}`, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: x - 44, width: 100, top: 594, textAlign: "center", fontFamily: NUNITO, fontWeight: 700, fontSize: 15, color: MUTE }}>{n}</div>
      </React.Fragment>; })}

      <Box2 x={0} y={634} w={1920} h={358} />
      <svg width={1920} height={30} style={{ position: "absolute", left: 0, top: 636 }}>{new Array(70).fill(0).map((_, i) => <line key={i} x1={172 + i * 25} x2={172 + i * 25} y1={i % 5 ? 20 : 12} y2={28} stroke={i % 5 ? LINE : MUTE} strokeWidth={1.5} />)}</svg>
      {PLAN.tracks.map((k) => <React.Fragment key={k.name}><div style={{ position: "absolute", left: 160, right: 0, top: k.y, height: k.h, background: "#0A1230" }} /><div style={{ position: "absolute", left: 18, top: k.y, lineHeight: `${k.h - 2}px`, fontFamily: NUNITO, fontWeight: 800, fontSize: 17, color: TXT }}>{k.name}</div></React.Fragment>)}
      {PLAN.clips.map((c, i) => <Landed key={i} c={c} t={t} />)}
      <div style={{ position: "absolute", left: headX - 1.5, top: 650, width: 3, height: 336, background: RED, zIndex: 3 }} /><div style={{ position: "absolute", left: headX - 9, top: 640, width: 18, height: 18, borderRadius: "5px 5px 9px 9px", background: RED, zIndex: 3 }} />

      <Box2 x={0} y={992} w={1920} h={88} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", justifyContent: "center", gap: 74, fontFamily: NUNITO, fontWeight: 800, fontSize: 17, color: MUTE }}>
        {([["Clips", <FilmIcon />], ["Edit", <Clapperboard />], ["Effects", <Sparkles />], ["Colour", <SlidersHorizontal />], ["Sound", <AudioLines />]] as [string, React.ReactElement<any>][]).map(([n, ic]) => <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: n === "Edit" ? AMBER : MUTE }}>{React.cloneElement(ic, { size: 27 })}{n}</div>)}
      </div>
      <div style={{ position: "absolute", right: 24, top: 1014, background: "#fff", color: INK, border: `3px solid ${INK}`, borderRadius: 13, padding: "2px 16px 5px", fontFamily: NUNITO, fontWeight: 900, fontSize: 24 }}>{cfg.badge ?? "Agents"}</div>
    </AbsoluteFill>
  );
};

// the preview jumps between shots like someone checking the edit; later shots open up as clips land
const SCRUB = [0.06, 0.2, 0.42, 0.12, 0.58, 0.33, 0.78, 0.5, 0.95, 0.68];
const scrub = (t: number, done: number) => {
  const k = Math.max(0, Math.floor((t - 1) / 0.42)), u = (t - 1) - k * 0.42;
  return Math.min(SCRUB[k % 10], 0.15 + 0.85 * done) * (cfg.filmLen - 0.5) + u * 0.9;
};
const Screen: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const done = PLAN.clips.filter((c) => c.t <= t).length / PLAN.clips.length;
  const open = map(t, PLAY_T + 0.04, PLAY_T + 0.42, 0, 1, io);
  const live = t >= PLAY_T;
  const ft = live ? Math.max(0, t - PLAN.film) : done === 0 ? 0 : scrub(t, done);
  const v = { x: VIEW.x + (FULL.x - VIEW.x) * open, y: VIEW.y + (FULL.y - VIEW.y) * open, w: VIEW.w + (FULL.w - VIEW.w) * open };
  return (
    <AbsoluteFill style={{ background: DEEP }}>
      <Audio src={staticFile(`${cfg.slug}/mix.wav`)} />
      {open < 1 && <Editor t={t} />}
      {TALL && live && <AbsoluteFill style={{ background: "#04070F", opacity: open, zIndex: 4 }} />}
      <div style={{ position: "absolute", left: v.x, top: v.y, width: v.w, height: (v.w * FH) / FW, overflow: "hidden", opacity: map(t, 0.95, 1.05), zIndex: live ? 5 : undefined }}>
        <div style={{ width: FW, height: FH, position: "relative", transform: `scale(${v.w / FW})`, transformOrigin: "0 0", filter: live ? undefined : `saturate(${0.15 + 0.85 * done}) brightness(${0.62 + 0.38 * done})` }}>
          <Film t={ft} />
          {cfg.note && live && <Note text={cfg.note} />}
        </div>
      </div>
      {t < PLAY_T && PLAN.clips.map((c, i) => <Flying key={i} c={c} t={t} />)}
      {t < PLAY_T + 0.3 && <div style={{ position: "absolute", inset: 0, zIndex: 6, opacity: 1 - map(t, PLAY_T + 0.08, PLAY_T + 0.28) }}>{PLAN.agents.map((_, a) => <Cursor key={a} a={a} t={t} />)}</div>}
    </AbsoluteFill>
  );
};
return Screen;
};

export const Note: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 40, bottom: 32, fontFamily: NUNITO, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,.62)", textShadow: "0 1px 6px #000" }}>{text}</div>
);
