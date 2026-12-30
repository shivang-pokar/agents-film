---
name: agents-film
description: Turn one line about a brand, product or story into a finished launch film made entirely in code, with an "AI agents editing" intro where 14 named AI cursors build the film in a drawn video editor before it plays full screen. Real 3D (three.js), synthesized music and sound effects, no stock footage. Outputs a 16:9 video to film on a laptop and a 9:16 reel. Built on Remotion. Free to run, no API key. USE WHEN /agents-film, brand ad, launch film, product promo, AI agents editing video, ad for my shop or app, video like the CRED ad.
---

# /agents-film <brand, product or story>

One line in → `<studio>/out/<slug>/<slug>-laptop-16x9.mp4` (1920×1080, 60 fps) + `<slug>-reel-9x16.mp4` (1080×1920, 30 fps).
`$SK` = the folder this file is in. The agents screen, clip thumbnails, timeline, sound and laptop are automatic. **Your work is the film.**

## 0. Studio (once)
`bash $SK/scripts/init.sh <studio>` (default `./agents-studio`; also repairs or updates it, never overwrites films). Needs Node 20+, python3 + numpy, ffmpeg. No API key. The `cred` example comes with it.

## 1. Facts first
Real brand → open its **official** site: what it does, who it is for, 3–4 true features, its look (colours, type mood, light). Write the source and date in a comment at the top of `Film.tsx`.
- Write new copy; don't reuse the brand's slogans. Don't copy its ads, films or site scenes.
- Set the brand name in type. Use a logo file only if the user gives you one.
- Made-up amounts, names and card numbers are fine as examples, never as claims.
- A brand the user doesn't work for **always** gets `"note": "Fan-made concept. Not made by <brand>."`

## 2. `<studio>/src/films/<slug>/project.json` (slug = kebab-case)
| key | |
|---|---|
| `title`, `badge` | editor title; name chip in the corner (the user's channel) |
| `filmLen` | seconds, 12–20 for a launch film, up to 30 for a story. Total = 5.5 + filmLen |
| `shape` | `wide` 1920×1080 (default) or `tall` 1080×1920 (stories) |
| `note` | honesty label over the film and in the reel |
| `hook` | 1–2 short lines for the 9:16 version, `*stars*` = highlighted. ≤ 24 characters a line |
| `reelLook` | 9:16 version. **`full`** = the film re-staged in vertical, filling the screen (best, use this for a `wide` film; the Film must handle `tall`, see 3). `clean` = the wide video in a strip (default). `laptop` = playing on a drawn laptop |
| `reelCenter` | `full` only: height of the film's centre, default 860. Use about 680 to leave the bottom free for a presenter or captions |
| `cta` | optional, at the end, e.g. `Comment AGENTS` |
| `agents` | optional: up to 14 names, in the order of the default list in `build.py` |
| `labels` | clip names per track: `Titles`(8) `Graphics`(7) `Light`(5) `Motion`(5). Use the film's own words |
| `music` | `bpm`, `root` (Hz), `mood` dark/bright, `from`/`to` = when the drums play (film seconds), `pad` 0–1.5 |
| `cues` | sounds in film seconds: `{"t":2.4,"s":"boom","g":0.9}`. `s`: kick tick hat clap whoosh boom riser ping coin thud. `n` + `gap` repeat; `d` length (whoosh, riser); `f` pitch (tick, ping). A whoosh is centred on `t` |

The agents are an animation. Never write a hook that says it is a live recording ("watch 14 agents edit live"). "Claude made this video" is true.

## 3. `Film.tsx` beside it: `export default` a `React.FC<{t: number}>`
`t` = film seconds. Everything must come from `t` (no `useFrame`, no CSS animation, no `Math.random`), because the editor preview jumps around in time.
- `kit/motion.ts`: `map(t, from, to, x, y, E.expo)`, `win(t, a, b)`, `lerp`, `rnd(i)`, `E.io out in expo back`.
- `kit/three3d.tsx` inside `<ThreeCanvas>`: `Studio3D` (reflections for metal), `Cam`, `Card3D`, `Coin`, `drawTexture` (wait for fonts first, see the example).

**Vertical version (`reelLook: "full"`)**: the Film also gets `tall` and `cy`. When `tall`, lay the same scenes out for 1080×1920 around the height `cy`: headline on top, object under it, text 130–150 px, nothing within 40 px of the sides, nothing important above y 150. For 3D, keep the picture 1080 wide and widen the camera (`fov` line in the example). Don't crop the wide film. Objects that overlap need clearly different depths, also while they move.

What makes it look like a launch film:
1. **One story with a turn**, not a feature list: tension (749, "almost.") → release (750, the gate opens) → 2–3 features → one line to remember → name.
2. **One world, one camera.** Things travel from shot to shot; avoid empty frames between scenes (bridge with light or the next object).
3. A new event every 0.7–1.5 s, and a sound cue on each one.
4. Real 3D light and material for the hero object. Two colours + neutrals, one display font + one text font.
5. 2–5 words on screen at a time, ≥ 100 px on a 1920 frame. Text never crosses an object: give it empty space or a dark scrim. No text in the same colour as what is behind it.
6. Hold the name for ≥ 2 s at the end.

## 4. Check, then render
```
bash $SK/scripts/render.sh <studio> <slug> thumbs   # film frames → the editor's clip bin (rerun after film changes)
bash $SK/scripts/render.sh <studio> <slug> stills   # 24-frame sheet → out/<slug>/check.jpg
bash $SK/scripts/render.sh <studio> <slug> all      # both videos (also: film, screen, reel)
```
Look at `check.jpg` and fix: overlaps, cut-off words, empty or black frames, unreadable text, wrong facts. Rendering takes about a minute per 5–10 s of video, so run it in the background. `JOBS=4` uses less of the computer.

## 5. Deliver
Both videos, what was checked, and which facts are real or made up. To film the laptop version: full screen, dark room, phone upright, focus and exposure locked, 60 fps if the screen flickers.
