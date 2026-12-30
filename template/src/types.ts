import type React from "react";
export type Clip = { tr: number; x: number; w: number; y: number; h: number; c: string; src: string; s: number; label: string; a: number; t: number; bend: number; rot: number; big: number };
export type Plan = { len: number; play: number; film: number; agents: { name: string; c: string }[]; tracks: { name: string; y: number; h: number }[]; clips: Clip[] };
export type Config = {
  slug: string; title: string; filmLen: number;
  shape?: "wide" | "tall";      // wide = 1920x1080 film, tall = 1080x1920 film
  badge?: string;               // name chip in the editor's corner (the channel)
  note?: string;                // small honest label shown over the film and in the reel
  hook?: string[];              // 9:16 version: 1-2 lines on top; *stars* = highlighted
  reelLook?: "full" | "clean" | "laptop"; // 9:16 version: film re-staged in vertical (needs a Film that handles `tall`), video at full width (default), or on a drawn laptop
  reelCenter?: number;          // "full" only: height of the film's centre, default 860; lower it to leave room at the bottom
  cta?: string;                 // 9:16 version: shown at the end, e.g. "Comment AGENTS"
};
export type Project = { cfg: Config; plan: Plan; Film: React.FC<{ t: number; tall?: boolean; cy?: number }> };
