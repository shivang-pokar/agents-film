import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { E, lerp, map, rnd } from "./kit/motion";
import type { Config, Plan, Project } from "./types";

// 9:16 version, ready to post. reelLook "clean" (default): the video at full width. "laptop": playing on a drawn laptop in a dark room.
// Needs public/<slug>/screen.mp4 (render.sh puts it there).
const { fontFamily: NUNITO } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const INK = "#1B2A5C", AMBER = "#F6B23E";
const Rich: React.FC<{ s: string }> = ({ s }) => <>{s.split("*").map((p, i) => (i % 2 ? <span key={i} style={{ background: AMBER, borderRadius: 14, padding: "0 14px 4px" }}>{p}</span> : p))}</>;
const ROWS = [14, 14, 13, 12];

const Top: React.FC<{ hook?: string[]; top: number }> = ({ hook = [], top }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
    {hook.map((h, i) => <div key={i} style={{ background: "#fff", color: INK, border: `4px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, borderRadius: 26, padding: "6px 28px 12px", fontWeight: 900, fontSize: 66, lineHeight: 1.12, textAlign: "center", whiteSpace: "nowrap" }}><Rich s={h} /></div>)}
  </div>
);

const createClean = (plan: Plan, cfg: Config): React.FC => () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const cta = cfg.cta ? map(t, plan.len - 3.5, plan.len - 3.2, 0, 1, E.back) : 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 42%, #1F2A7A 0%, #071029 72%)", overflow: "hidden", fontFamily: NUNITO }}>
      <Top hook={cfg.hook} top={300} />
      <div style={{ position: "absolute", left: 0, top: 580, width: 1080, height: 608, boxShadow: "0 0 0 4px #fff, 0 40px 100px rgba(0,0,0,.65)" }}><OffthreadVideo src={staticFile(`${cfg.slug}/screen.mp4`)} style={{ width: 1080, height: 608, display: "block" }} /></div>
      {cfg.note && <div style={{ position: "absolute", left: 0, right: 0, top: 1212, textAlign: "center", fontWeight: 800, fontSize: 30, color: "#C9D3F5" }}>{cfg.note}</div>}
      {cfg.cta && cta > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", transform: `scale(${cta})` }}><div style={{ background: AMBER, color: INK, border: `5px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}`, borderRadius: 30, padding: "8px 40px 16px", fontWeight: 900, fontSize: 76 }}>{cfg.cta}</div></div>}
    </AbsoluteFill>
  );
};

// The editor is shown big and panned, then the film itself is drawn in full vertical.
const createFull = (plan: Plan, cfg: Config, Film: Project["Film"]): React.FC => () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, cy = cfg.reelCenter ?? 860;
  const ft = t - plan.film, k = map(t, 0, 0.7, 0.66, 0.86, E.io) + map(t, plan.play - 0.15, plan.film, 0, 0.5, E.in);
  const fx = lerp(lerp(620, 820, map(t, 0.6, 2.4, 0, 1, E.io)), 1180, map(t, 2.4, 4.6, 0, 1, E.io)), end = map(t, 4.6, plan.play, 0, 1, E.io);
  const X = Math.min(0, Math.max(1080 - 1920 * k, 540 - lerp(fx, 900, end) * k)), Y = cy + lerp(135, 0, map(t, plan.play - 0.15, plan.film, 0, 1, E.in)) - lerp(540, 326, map(t, plan.play - 0.15, plan.film, 0, 1, E.in)) * k;
  const head = 1 - map(t, plan.film - 0.2, plan.film), cta = cfg.cta ? map(t, plan.len - 3.5, plan.len - 3.2, 0, 1, E.back) : 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 60% at 50% 42%, #1F2A7A 0%, #071029 74%)", overflow: "hidden", fontFamily: NUNITO }}>
      {ft < 0 ? <div style={{ position: "absolute", left: X, top: Y, width: 1920 * k, height: 1080 * k, boxShadow: "0 0 0 4px #fff, 0 40px 120px #000" }}><OffthreadVideo muted src={staticFile(`${cfg.slug}/screen.mp4`)} style={{ width: "100%", height: "100%", display: "block" }} /></div> : <Film t={ft} tall cy={cy} />}
      {ft >= 0 && ft < 0.25 && <AbsoluteFill style={{ background: "#fff", opacity: 0.5 * (1 - ft / 0.25) }} />}
      {head > 0 && <div style={{ opacity: head }}><Top hook={cfg.hook} top={150} /></div>}
      {cfg.note && <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", fontWeight: 800, fontSize: 30, color: "#F1F4FF", textShadow: "0 2px 10px #000, 0 0 4px #000" }}>{cfg.note}</div>}
      {cfg.cta && cta > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", transform: `scale(${cta})` }}><div style={{ background: AMBER, color: INK, border: `5px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}`, borderRadius: 30, padding: "8px 40px 16px", fontWeight: 900, fontSize: 76 }}>{cfg.cta}</div></div>}
      <Audio src={staticFile(`${cfg.slug}/mix.wav`)} />
    </AbsoluteFill>
  );
};

export const createReel = (plan: Plan, cfg: Config, Film: Project["Film"]): React.FC => (cfg.reelLook === "full" ? createFull(plan, cfg, Film) : cfg.reelLook === "laptop" ? createLaptop(plan, cfg) : createClean(plan, cfg));

const createLaptop = (plan: Plan, cfg: Config): React.FC => () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const push = map(t, plan.play, plan.play + 1.4, 0, 1, E.io);
  const sway = { x: Math.sin(t * 0.9) * 5 + Math.sin(t * 2.3) * 2, y: Math.cos(t * 0.8) * 5, r: Math.sin(t * 0.6) * 0.35 };
  const W = 1010, H = (W * 9) / 16, cta = cfg.cta ? map(t, plan.len - 3, plan.len - 2.7, 0, 1, E.back) : 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, #18244F 0%, #0A1230 38%, #03060F 78%)", overflow: "hidden", fontFamily: NUNITO }}>
      {new Array(26).fill(0).map((_, i) => { const d = 26 + rnd(i) * 54; return <div key={i} style={{ position: "absolute", left: rnd(i, 2) * 1080 - d / 2 + sway.x * 0.6, top: 40 + rnd(i, 3) * 560 + Math.sin(i) * 30, width: d, height: d, borderRadius: "50%", background: i % 3 ? "#FFB65C" : "#FFE2AE", filter: "blur(7px)", opacity: 0.1 + 0.2 * Math.abs(Math.sin(t * 0.9 + i * 1.7)) }} />; })}
      <AbsoluteFill style={{ transform: `translate(${sway.x}px, ${sway.y}px) rotate(${sway.r}deg) scale(${1 + 0.055 * push})`, transformOrigin: "540px 860px" }}>
        <div style={{ position: "absolute", left: -60, right: -60, top: 700, height: 700, background: "radial-gradient(ellipse at 50% 40%, rgba(110,139,255,.30), transparent 62%)" }} />
        <div style={{ position: "absolute", left: 540 - W / 2 - 16, top: 560, width: W + 32, height: H + 40, borderRadius: "30px 30px 6px 6px", background: "#05070D", boxShadow: "0 0 0 2.5px #3A4260, 0 0 90px rgba(110,139,255,.28)" }}>
          <OffthreadVideo src={staticFile(`${cfg.slug}/screen.mp4`)} style={{ position: "absolute", left: 16, top: 18, width: W, height: H, borderRadius: 8 }} />
        </div>
        <div style={{ position: "absolute", left: 540 - 560, top: 560 + H + 40, width: 1120, height: 16, background: "linear-gradient(#0B0E18,#4A5372)", borderRadius: "0 0 5px 5px" }} />
        <div style={{ position: "absolute", left: 540 - 560, top: 560 + H + 54, width: 1120, height: 620, transform: "perspective(1300px) rotateX(38deg)", transformOrigin: "50% 0", background: "linear-gradient(#2B3350, #161C33 70%, #0C1122)", borderRadius: "0 0 40px 40px", boxShadow: "inset 0 3px 0 #59638A, 0 60px 90px #000" }}>
          <div style={{ position: "absolute", left: 90, right: 90, top: 34, height: 300, background: "#070A14", borderRadius: 14, padding: 10, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 7 }}>
            {ROWS.map((n, r) => <div key={r} style={{ flex: 1, display: "flex", gap: 7 }}>{new Array(n).fill(0).map((_, k) => <div key={k} style={{ flex: (k === 0 || k === n - 1) && r ? 1.5 : 1, background: "#141A2E", borderRadius: 7, boxShadow: `inset 0 0 0 1px rgba(150,170,255,${0.16 + 0.1 * Math.sin(t * 2 + k + r)})` }} />)}</div>)}
            <div style={{ flex: 1, display: "flex", gap: 7 }}>{[1, 1, 1, 1.4, 6.2, 1.4, 1, 1, 1].map((w, k) => <div key={k} style={{ flex: w, background: "#141A2E", borderRadius: 7, boxShadow: "inset 0 0 0 1px rgba(150,170,255,.2)" }} />)}</div>
          </div>
          <div style={{ position: "absolute", left: 350, right: 350, top: 360, height: 220, borderRadius: 16, background: "#1D2440", boxShadow: "inset 0 0 0 2px #323B5E" }} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 235, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        {(cfg.hook ?? []).map((h, i) => <div key={i} style={{ background: "#fff", color: INK, border: `4px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, borderRadius: 26, padding: "6px 28px 12px", fontWeight: 900, fontSize: 62, lineHeight: 1.12, textAlign: "center", whiteSpace: "nowrap" }}><Rich s={h} /></div>)}
      </div>
      {cfg.cta && cta > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", transform: `scale(${cta})` }}><div style={{ background: AMBER, color: INK, border: `5px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}`, borderRadius: 30, padding: "8px 40px 16px", fontWeight: 900, fontSize: 66 }}>{cfg.cta}</div></div>}
      {cfg.note && <div style={{ position: "absolute", left: 0, right: 0, top: 1570, textAlign: "center", fontWeight: 700, fontSize: 27, color: "rgba(255,255,255,.66)" }}>{cfg.note}</div>}
    </AbsoluteFill>
  );
};
