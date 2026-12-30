import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as loadSans } from "@remotion/google-fonts/Outfit";
import * as THREE from "three";
import { E, lerp, map, rnd, win } from "../../kit/motion";
import { Cam, Card3D, Coin, drawTexture, Studio3D } from "../../kit/three3d";

// CRED concept film, 16 s, 1920x1080. Fan-made: own copy, own drawings, no brand assets.
// Facts from cred.club (30 Dec 2026): 750+ score to join, payment reminders, hidden fees, coins on payments.
// Card names, amounts and fees on screen are made-up examples.
// 0 score climbs, sticks at 749 · 2.4 gate opens at 750 · 3.6 cards · 6.4 statement · 9.8 pay, coins · 12.6 ring + name

const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
const sans = loadSans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] });
const SERIF = serif.fontFamily, SANS = sans.fontFamily;
const IVORY = "#F6EFE2", GOLD = "#E9AE5C", DIM = "#8D877C";

const CARDS = [
  { c: "#141517", ink: IVORY, name: "midnight", no: "4417" },
  { c: "#A9632F", ink: "#FFF1DC", name: "copper", no: "0923" },
  { c: "#D9D0BF", ink: "#1D1B18", name: "ivory", no: "7750" },
  { c: "#143C33", ink: "#DDF2E6", name: "forest", no: "3086" },
];
const face = (k: (typeof CARDS)[number]) => drawTexture(1010, 638, (g) => {
  g.fillStyle = k.c; g.fillRect(0, 0, 1010, 638);
  g.globalAlpha = 0.1; g.strokeStyle = k.ink; g.lineWidth = 3;
  for (let i = 0; i < 15; i++) { g.beginPath(); g.arc(1010, 638, 120 + i * 62, Math.PI, Math.PI * 1.5); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = "#E3BE7E"; g.beginPath(); g.roundRect(76, 226, 122, 94, 16); g.fill();
  g.strokeStyle = "rgba(60,40,10,.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(76, 273); g.lineTo(198, 273); g.moveTo(137, 226); g.lineTo(137, 320); g.stroke();
  g.fillStyle = k.ink; g.font = `400 76px ${SERIF}`; g.fillText(k.name, 74, 132);
  g.font = `500 46px ${SANS}`; g.fillText(`••••   ${k.no}`, 76, 560);
});

// ---------- 3D world ----------
const FINS = 26, FW = 0.92;
const World: React.FC<{ t: number; faces: THREE.Texture[]; tall: boolean; fov: number }> = ({ t, faces, tall, fov }) => {
  const thru = map(t, 2.55, 4.0, 0, 1, E.io), glow = map(t, 2.4, 3.1, 0, 1, E.out) * (1 - map(t, 3.3, 4.2));
  const camZ = t < 4 ? lerp(8.6 - t * 0.35, -9, thru) : -9;
  const end = map(t, 12.5, 13.5, 0, 1, E.io);
  return (
    <>
      <Studio3D intensity={t < 3.1 ? 0.3 + glow * 0.3 : 0.55} />
      <Cam pos={[Math.sin(t * 0.35) * 0.25 * (t < 4 ? 1 - thru : 1), 0.1, camZ]} look={[0, 0, camZ - 10]} fov={fov} />
      <directionalLight position={[4, 6, 6]} intensity={t < 3.6 ? 0.55 : 1.6} color="#FFE7C4" />
      <directionalLight position={[-6, 2, -4]} intensity={1.1} color="#9FB4FF" />
      {t < 4.1 && (
        <>
          {new Array(FINS).fill(0).map((_, i) => {
            const d = i - (FINS - 1) / 2, u = map(t, 2.4 + Math.abs(d) * 0.05, 3.05 + Math.abs(d) * 0.05, 0, 1, E.io);
            return <mesh key={i} position={[(d + Math.sign(d) * 0.9 * u) * FW, 0, 0]} rotation={[0, (Math.PI / 2) * u * Math.sign(d), 0]}><boxGeometry args={[FW * 0.985, tall ? 34 : 12, 0.1]} /><meshStandardMaterial color="#4A4B52" metalness={0.7} roughness={0.42} /></mesh>;
          })}
          <mesh position={[0, 0, -6]}><planeGeometry args={[44, tall ? 60 : 26]} /><meshBasicMaterial color={new THREE.Color("#FFC981").multiplyScalar(glow)} toneMapped={false} transparent opacity={1 - map(t, 3.35, 3.8)} /></mesh>
          <pointLight position={[0, 0, -3]} intensity={260 * glow} color="#FFC27A" distance={30} />
          <pointLight position={[Math.sin(t * 1.5 - 0.9) * 7, 2.2, 3.4]} intensity={70} color="#FFB870" />
        </>
      )}
      {t > 2.9 && t < 7.4 && CARDS.map((k, i) => {
        const a = 3.05 + i * 0.22, inn = map(t, a, a + 1.0, 0, 1, E.expo), side = i % 2 ? 1 : -1;
        const fan = map(t, 5.0, 5.7, 0, 1, E.io), up = map(t, 6.1 + i * 0.07, 6.9 + i * 0.07, 0, 1, E.in);
        const f = i - 1.5;
        const x0 = lerp(side * 9, (tall ? 0 : 2.9) + side * (tall ? 0.45 + 0.12 * i : 0.7 + 0.25 * i), inn), y0 = lerp(-4 + i, (i - 1.5) * 0.8, inn), r0 = lerp(side * 4, side * (tall ? 0.28 : 0.5) + Math.sin(t + i) * 0.12, inn);
        const x = lerp(x0, f * (tall ? 0.7 : 0.86) + (tall ? -0.05 : 2.95), fan), z = -17.6 + (tall ? [0, 1.1, 2.2, 3.3] : [0, 1, 2.5, 1.7])[i] * lerp(1, 0, fan) + i * 0.4 * fan + 0.6 * fan, ry = lerp(r0, 0.4, fan), rz = lerp(side * 0.2, -f * 0.13, fan);
        const y = lerp(y0, -0.15 - Math.abs(f) * 0.12, fan) + up * 8 - (tall ? 1.05 * (1 - up) : 0);
        return <Card3D key={i} position={[x, y + Math.sin(t * 1.4 + i) * 0.05, z]} rotation={[0.06, ry, rz]} scale={tall ? 0.76 : 0.88} color={k.c} face={faces[i]} metal={i === 2 ? 0.5 : 0.8} rough={0.34} />;
      })}
      {t > 9.7 && new Array(96).fill(0).map((_, i) => {
        const born = 9.8 + rnd(i) * 0.7, u = t - born; if (u < 0) return null;
        const slow = u < 0.9 ? u : 0.9 + (u - 0.9) * 0.55; // slow motion after the burst
        const ang = rnd(i, 2) * Math.PI * 2, sp = 1.4 + rnd(i, 3) * 3.6;
        const px = Math.cos(ang) * sp * slow * (tall ? 0.62 : 1), pz = -18 + Math.sin(ang) * sp * slow * 0.75, py = -5.2 + (8.2 + rnd(i, 4) * 3.4) * slow - 4.4 * slow * slow;
        const ra = (i / 96) * Math.PI * 2 + t * 0.32, R = 5.15 + (i % 3) * 0.42, e = map(end, (i % 12) * 0.02, 0.76 + (i % 12) * 0.02, 0, 1, E.io);
        const tx = Math.cos(ra) * R * (tall ? 0.53 : 1), ty = Math.sin(ra) * R * (tall ? 0.55 : 0.5), tz = -18 + Math.sin(ra * 2) * 0.7;
        return <Coin key={i} position={[lerp(px, tx, e), lerp(Math.max(py, -9), ty, e), lerp(pz, tz, e)]} rotation={[t * (1 + rnd(i, 5) * 3), t * (1.5 + rnd(i, 6) * 3) + i, 0]} scale={0.78 + rnd(i, 7) * 0.5} color={i % 7 === 0 ? "#F6E7CC" : "#E5A44A"} />;
      })}
      {t > 9.7 && <pointLight position={[0, -1, -14]} intensity={90 * map(t, 9.8, 10.2)} color="#FFB45C" distance={22} />}
    </>
  );
};

// ---------- type ----------
const Line: React.FC<{ t: number; a: number; b: number; size?: number; color?: string; children: string }> = ({ t, a, b, size = 128, color = IVORY, children }) => {
  if (t < a || t > b) return null;
  return <div style={{ fontFamily: SERIF, fontSize: size, lineHeight: 1.04, color, whiteSpace: "nowrap", opacity: 1 - map(t, b - 0.22, b) }}>{children.split(" ").map((w, i) => { const u = map(t, a + i * 0.09, a + 0.45 + i * 0.09, 0, 1, E.expo); return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", transform: `translateY(${(1 - u) * 60}px)`, opacity: u, filter: `blur(${(1 - u) * 10}px)` }}>{w}</span>; })}</div>;
};
const ROWS: [string, string, boolean?][] = [["groceries", "₹2,340"], ["flight to goa", "₹6,480"], ["card protection fee", "₹590", true], ["dinner", "₹1,890"]];

// tall = the same film staged for 1080x1920; cy = the height of its centre in that frame.
const Film: React.FC<{ t: number; tall?: boolean; cy?: number }> = ({ t, tall = false, cy = 860 }) => {
  const H = tall ? 2 * Math.max(cy, 1920 - cy) : 1080, W = tall ? 1080 : 1920;
  const fov = tall ? (2 * Math.atan((0.375 * H) / 1080) * 180) / Math.PI : 42;
  const mid: React.CSSProperties = { position: "absolute", left: 0, width: W, top: tall ? cy - 540 : 0, height: 1080, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" };
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { Promise.all([serif.waitUntilDone(), sans.waitUntilDone()]).then(() => { setReady(true); continueRender(h); }); }, [h]);
  const faces = useMemo(() => (ready ? CARDS.map(face) : []), [ready]);
  if (!ready) return <AbsoluteFill style={{ background: "#000" }} />;
  const score = t < 1.55 ? Math.round(map(t, 0.2, 1.55, 300, 749, E.out)) : t < 2.4 ? 749 : 750;
  const jolt = t >= 1.55 && t < 1.9 ? Math.sin((t - 1.55) * 70) * 10 * (1 - (t - 1.55) / 0.35) : 0;
  const pass = map(t, 2.4, 2.62, 0, 1, E.back), fly = map(t, 2.75, 3.45, 0, 1, E.in);
  const panel = map(t, 6.3, 7.1, 0, 1, E.expo), pOut = map(t, 9.85, 10.15, 0, 1, E.in), scan = map(t, 7.45, 8.35, 0, 1, E.io), found = map(t, 8.35, 8.65, 0, 1, E.back);
  const press = win(t, 9.62, 9.9, 0.1, 0.12);
  const name = map(t, 12.9, 13.6, 0, 1, E.expo);
  return (
    <AbsoluteFill style={{ background: t < 3.6 ? "#0A0A0B" : "radial-gradient(circle at 62% 55%, #2A211A 0%, #100E0D 46%, #050505 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: tall ? cy - H / 2 : 0, width: W, height: H }}><ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true }} camera={{ near: 0.1, far: 80 }}><World t={t} faces={faces} tall={tall} fov={fov} /></ThreeCanvas></div>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 52%, rgba(0,0,0,.62) 100%)" }} />

      {t > 2.9 && t < 4.1 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #FFE2B4, #FFC47A 45%, #C98237)", opacity: map(t, 2.95, 3.3, 0, 1, E.in) * (1 - map(t, 3.32, 4.0, 0, 1, E.out)) }} />}
      {t < 3.5 && (
        <div style={{ ...mid, opacity: 1 - map(t, 3.15, 3.45) }}>
          <div style={{ transform: `translateX(${jolt}px) scale(${1 + t * 0.03 + 0.12 * pass + fly * 2.6})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <svg width={900} height={300} viewBox="0 0 900 300" style={{ overflow: "visible", marginBottom: -190 }}>
              <path d="M60 300A390 390 0 0 1 840 300" fill="none" stroke="#ffffff22" strokeWidth={5} strokeLinecap="round" />
              <path d="M60 300A390 390 0 0 1 840 300" pathLength={1} fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${(score - 300) / 600} 2`} />
            </svg>
            <div style={{ fontFamily: SERIF, fontSize: 330, lineHeight: 1, color: score >= 750 ? "#FFD79A" : IVORY, fontVariantNumeric: "tabular-nums", textShadow: score >= 750 ? t > 2.55 ? "0 0 26px #1A0D00, 0 0 70px #1A0D00" : "0 0 90px #FFB45C" : "0 8px 50px #000" }}>{score}</div>
            <div style={{ height: 90, fontFamily: SANS, fontWeight: 500, fontSize: 50, letterSpacing: 3, textShadow: "0 0 18px #1A0D00, 0 0 34px #1A0D00", color: score >= 750 ? "#FFE7C2" : DIM }}>{t < 1.62 ? "your credit score" : t < 2.4 ? "almost." : "you're in."}</div>
          </div>
        </div>
      )}

      <div style={{ position: "absolute", left: tall ? 80 : 130, top: tall ? cy - 470 : 400 }}>
        <Line t={t} a={4.0} b={6.25} size={tall ? 150 : 128}>all your cards.</Line>
        <Line t={t} a={4.75} b={6.25} size={tall ? 150 : 128} color={GOLD}>one place.</Line>
      </div>

      {t > 6.3 && t < 10.2 && (
        <>
          <div style={{ position: "absolute", left: tall ? 80 : 960, top: tall ? cy - 520 : 370 }}>
            <Line t={t} a={6.75} b={8.3} size={152}>due dates,</Line><Line t={t} a={6.95} b={8.3} size={152}>remembered.</Line>
            <Line t={t} a={8.38} b={10.1} size={152}>hidden fees,</Line><Line t={t} a={8.6} b={10.1} size={152} color={GOLD}>found.</Line>
          </div>
          <div style={{ position: "absolute", left: tall ? 210 : 130, top: tall ? cy - 175 : 130, width: 660, perspective: 1600, transform: tall ? "scale(0.94)" : undefined, transformOrigin: "50% 0" }}>
            <div style={{ transform: `translateY(${(1 - panel) * 900 + pOut * 260}px) rotateY(${22 - (t - 6.3) * 3.4}deg) rotateX(${5 - (t - 6.3)}deg) scale(${1 - pOut * 0.25})`, opacity: 1 - pOut, background: "linear-gradient(160deg,#1C1B1C,#0D0D0E)", border: "1.5px solid #ffffff26", borderRadius: 34, padding: "40px 44px", boxShadow: "0 60px 120px #000, inset 0 1px 0 #ffffff30", fontFamily: SANS, color: IVORY, position: "relative", overflow: "hidden" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30, color: DIM }}><span>midnight •••• 4417</span><span style={{ color: "#111", background: GOLD, borderRadius: 40, padding: "4px 20px 6px", fontWeight: 600, fontSize: 26, transform: `scale(${map(t, 7.0, 7.3, 0, 1, E.back)})` }}>due in 3 days</span></div>
              <div style={{ fontFamily: SERIF, fontSize: 106, margin: "16px 0 24px" }}>₹11,300</div>
              {ROWS.map(([n, v, bad], i) => { const u = map(t, 6.75 + i * 0.1, 7.15 + i * 0.1, 0, 1, E.out), hot = bad ? found : 0; return (
                <div key={n} style={{ display: "flex", justifyContent: "space-between", fontSize: 36, padding: "17px 20px", margin: "0 -20px", borderRadius: 18, borderTop: hot ? "1.5px solid transparent" : "1.5px solid #ffffff14", opacity: u, transform: `translateX(${(1 - u) * 60}px) scale(${1 + 0.05 * hot})`, background: `rgba(233,174,92,${hot})`, color: hot > 0.5 ? "#1A1208" : IVORY, fontWeight: hot > 0.5 ? 700 : 400 }}><span>{n}</span><span>{v}</span></div>); })}
              <div style={{ marginTop: 28, background: press > 0.4 ? GOLD : IVORY, color: "#111", borderRadius: 22, textAlign: "center", fontWeight: 600, fontSize: 40, padding: "20px 0 24px", transform: `scale(${1 - press * 0.06})` }}>pay now</div>
              {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 290 + scan * 320, height: 5, background: "#FFD79A", boxShadow: "0 0 46px 14px #FFB45C88" }} />}
            </div>
          </div>
        </>
      )}

      {t > 10 && t < 12.7 && (
        <div style={{ ...mid, textShadow: "0 6px 60px #000, 0 0 24px #000", background: `radial-gradient(ellipse at 50% 50%, rgba(5,4,3,${0.86 * win(t, 10.15, 12.6, 0.4, 0.3)}) 0%, rgba(5,4,3,${0.6 * win(t, 10.15, 12.6, 0.4, 0.3)}) 38%, transparent 62%)` }}>
          <Line t={t} a={10.15} b={12.55} size={tall ? 134 : 176}>pay the bill.</Line>
          <Line t={t} a={11.0} b={12.55} size={tall ? 134 : 176} color={GOLD}>keep the coins.</Line>
        </div>
      )}

      {t > 12.8 && (
        <div style={mid}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: tall ? 190 : 250, lineHeight: 1, color: IVORY, letterSpacing: lerp(130, 34, name), marginRight: -34, opacity: name, filter: `blur(${(1 - name) * 14}px)`, textShadow: "0 0 90px rgba(255,180,92,.35)" }}>CRED</div>
          <div style={{ marginTop: 26, fontFamily: SERIF, fontSize: 62, color: GOLD, opacity: map(t, 13.5, 14.0), transform: `translateY(${(1 - map(t, 13.5, 14.0, 0, 1, E.out)) * 24}px)` }}>for the 750 and up.</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
export default Film;
