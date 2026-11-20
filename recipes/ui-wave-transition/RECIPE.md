# Recipe: ui-wave-transition (glass-lens "wave" product film)

[![ui-wave-transition preview (looping)](examples/preview.gif)](examples/cresavo-waves-v4-16x9.mp4)

_Looping preview. Full quality: [16:9 MP4](examples/cresavo-waves-v4-16x9.mp4) · [9:16 MP4](examples/cresavo-waves-v4-9x16.mp4)._

**Looks like:** pure-black canvas, dark graphite UI cards. A short wide shot of a calm dashboard, a hard cut to a tight, slightly tilted macro of the hero card, the cursor presses a button (it squishes), and a thick convex glass cylinder rolls up from the button across the card: the UI under it is magnified and bent, with a soft cyan fringe on the leading edge and orange/magenta on the trailing edge. Text swaps row by row as the lens passes (no cross-fade). Afterwards the flat card background has become a warm, glowing, slowly drifting texture with star sparkle (a "reward" state). A second macro on a small pill card repeats it horizontally, then a final wide shot shows the changed states and an end card.
**Length / formats:** 8.0 s, 60 fps, silent. 16:9 (1920x1080) and 9:16 (1080x1920).
**Tools:** Remotion 4 + a custom WebGL fragment shader (Canvas 2D card textures), Chrome headless with `--gl=swangle`. Free. Built with Codex (default model gpt-6.1-terra, ChatGPT login) in several rounds from a visual reference.
**Status:** done (v4). Content is parametrised in one file.

## Files
- `src/config.ts`: **the one file to edit** (see below). `src/config.barber.example.ts`: a different fictional subject proving the switch.
- `src/index.tsx`: compositions `CresavoWaveV4-16x9`, `CresavoWaveV4-9x16`; layout of the wide dashboard, macro framing, cursor, timeline logic, end card.
- `src/Lens.tsx`: Canvas 2D texture painting (state A and B of the hero card and pill) + the WebGL lens shader + reward glow.
- `examples/`: delivered v4 MP4s (16:9, 9:16), contact sheets, a full-size mid-wave frame (`midwave-full-16x9.png`), a pill mid-wave (`midwave-pill-16x9.png`) and 3 stills from the barber config.
- `reference-notes/briefing-pattern.md`: the round-by-round briefing pattern that produced this look; reuse it when briefing a variant.

## Beat timeline (defaults, seconds; all in `config.timeline`)
| t | beat |
|---|---|
| 0.00-0.80 | wide dashboard, everything already in place (no slow settle) |
| 0.80 | hard cut to booking-card macro (tilt -2 deg, slow pan) |
| 0.8-1.2 | cursor travels to the button |
| 1.12-1.32 | press: button squishes (scaleY 0.9) and releases |
| 1.32-2.20 | glass-lens wave rolls bottom to top; rows hard-swap as the peak passes; glow appears behind it |
| 3.65 | cut to the pill macro; cursor to its button, press 3.96-4.12 |
| 4.12-4.82 | horizontal wave; title, check badge and button swap as the peak passes each |
| 5.35 | final wide shot with changed states (calendar slot filled, pill sent, hero glowing) |
| 6.25-8.0 | end card (wordmark, tagline, URL, licence line) |

## Technique (how the lens works)
1. Each card state (A = before, B = after) is painted once to a Canvas 2D at 2x resolution (Inter, rounded rects, check icon, button) in `Lens.tsx`.
2. A WebGL fragment shader gets both textures and a frame-driven `peak` position. Along the travel axis it builds a cylinder-like profile `pow(1 - d^2, 2)` with `d = (axis - peak) / bandHalfWidth`, displaces the texture UVs by the profile slope (magnification ~1.4-1.8x at the centre, smooth return at the rims), and samples R and B with a small opposite offset for chromatic aberration (about 2-4 px at 1080p, scaled by the gradient).
3. State swap: per row (booking card) or per element (pill) the shader picks texture B once `peak` has crossed that element's anchor position, so glyphs are never cut mid-letter. Background reveal uses a smoothstep around the peak.
4. Reward glow: fbm-style noise plus amber / rose / teal radial terms, `time`-driven drift and hashed star twinkle, composited under the content. Colours are uniforms from `config.palette.shader`.
5. Rim: soft specular line near the cylinder top, darker soft shadow near the bottom, slight multi-tap blur toward the rims, SDF-style rounded-rect clip.
6. Everything is a pure function of the Remotion frame (`useCurrentFrame`). No real-time state, so frames are deterministic and seekable.

## Parameters to change (all in `src/config.ts`)
| key | what |
|---|---|
| `brand` | wordmark, dot, tagline, URL line, licence line (end card) |
| `status` | top-left pill text before/after |
| `booking` | small label, quoted request, title, 4 rows (label+value before/after), badge, subtitle, button before/after |
| `calendar` | title, range, weekdays, time rows, `slot` (column, row, before text, after text lines) |
| `reminder` | pill title and button before/after (keep the button label short, like `✓  Sent`, so it fits) |
| `palette` | card, text, muted, accent, check colour, end-card glow, and `shader` glow colours (base, glow, amber, rose, teal as 0-1 RGB) |
| `fontFamily` | default Inter (system or loaded) |
| `timeline` | fps, duration, cut times, wave start/end, press and cursor timings |

Layout is built for 4 booking rows and a 5 x 5 calendar; more rows need layout edits in `index.tsx`/`Lens.tsx`. Keep strings short (the barber example is a good length reference). To use the barber example change the last export of `config.ts` from `defaultConfig` to `barberConfig`.

## Render
```bash
cd recipes/ui-wave-transition
npm ci
npm run render:16x9     # remotion render src/index.tsx CresavoWaveV4-16x9 out/cresavo-16x9.mp4 --gl=swangle --concurrency=4
npm run render:9x16
# one frame (fast check), e.g. mid-wave at 1.6 s = frame 96:
npx remotion still src/index.tsx CresavoWaveV4-16x9 out/still.png --frame=96 --gl=swangle
```
`--gl=swangle` is required on the box: plain `--gl=angle` gave no WebGL headless. Needs Node >= 20 and a Chrome that Remotion can use (it downloads Chrome Headless Shell on first run, or pass `--browser-executable /usr/bin/google-chrome-stable`). Expect a few minutes per format with 4 workers.

## How to ask Codex to make a variant
```bash
cd recipes/ui-wave-transition
env -u OPENAI_API_KEY codex exec -c model_reasoning_effort=high --dangerously-bypass-approvals-and-sandbox \
  "Read RECIPE.md and edit ONLY src/config.ts to make this video for <subject: product, request text, rows, calendar slot, colours>. Render stills at frames 20, 90, 130, 250, 300, 440 for both formats, view them, fix any clipped or overflowing text, then render both MP4s."
```
Briefs that worked: see `reference-notes/briefing-pattern.md`.

## QA checklist
1. Stills at frames 20, 70, 90, 100, 130, 250, 300, 380, 440 in both formats; view them full size (wide shot, press, mid-wave with fringes, swap, reward, pill mid-wave, pill end, final wide, end card).
2. A 10-15 fps strip of each wave: at least 8 distinct wave frames, no sliced glyphs, no flicker, no blank frames.
3. No text overflow in the pill button or rows; 9:16 hero card is not stretched.
4. 9:16 safe zone: nothing important in the bottom 20% (y >= 1536).
5. `ffprobe`: 8.0 s, 60 fps, right sizes. Contact sheet: `ffmpeg -i in.mp4 -vf "fps=4,scale=320:-1,tile=6x6" -frames:v 1 contact.png`.

## Known weaknesses
- Fringes are visible but milder than the reference video; the glass rim can read as a narrow stripe (most on the pill).
- The reward glow is brighter than v3 but not as luminous or "starry" as the reference.
- 9:16 pill macro is small with black space above it; the cursor still rests on the button after the swap.
- Layout assumes 4 rows / 5 columns; very long strings overflow.
- `tsc --noEmit` is not wired (no TypeScript compiler installed in the project), so there is no type check script.

## Credits and licences
- Visual idea inspired by public glass-wave UI transition demos (for example James Camarota's "Waves at home"). The lens effect here was written from scratch; this repo contains none of their code and none of the Distortion Waves library.
- Inter: SIL Open Font License 1.1 (The Inter Project Authors).
- Remotion: source-available licence. Individuals and small companies may use it free, even commercially; larger companies need a company licence. **Check the current Remotion licence terms against your own company before selling renders** (see root README).
