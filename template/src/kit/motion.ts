import { Easing, interpolate } from "remotion";
export const E = { io: Easing.inOut(Easing.cubic), out: Easing.out(Easing.cubic), in: Easing.in(Easing.cubic), expo: Easing.out(Easing.exp), back: Easing.out(Easing.back(1.7)), lin: (n: number) => n };
/** clamp-mapped time: map(t, from, to, x, y, ease) */
export const map = (t: number, a: number, b: number, x = 0, y = 1, easing: (n: number) => number = E.lin) =>
  interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
/** 0 → 1 → 0 window with soft edges */
export const win = (t: number, a: number, b: number, i = 0.2, o = 0.2) => Math.min(map(t, a, a + i), 1 - map(t, b - o, b));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const rnd = (i: number, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
