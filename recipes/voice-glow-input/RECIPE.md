# Recipe: voice-glow-input (voice input with a spectrum of glowing pixels)

[![voice-glow-input preview (looping)](examples/preview.gif)](examples/voice-glow-input-16x9.mp4)

_Looping preview. Full quality: [16:9 MP4](examples/voice-glow-input-16x9.mp4) · [9:16 MP4](examples/voice-glow-input-9x16.mp4)._

**Looks like:** pure #0a0a0a canvas, floating dark rounded panels (a chat panel above, an input panel below), Inter type. A click on the mic opens the input to "Listening..."; along its bottom edge a dense grid of tiny crisp squares behaves like an audio spectrum: rainbow hues, a stippled (dithered) top edge, floating dust pixels, bouncing with a voice while the request is typed. A 3D tilt + zoom with depth of field (the chat panel behind goes soft, the input stays sharp). "Thinking..." flattens the grid into a cyan/blue/purple beam sweeping left to right. A result card snaps in ("Booked: Fri 14:00 with Sara"), the input returns to idle and the pixels bulge up toward the hovering cursor. Flat end card.
**Length / formats:** 8.8 s, 60 fps, silent. 16:9 (1920x1080) and 9:16 (1080x1920; bottom 20% kept clear, measured max deviation 0 from the background over all 528 frames).
**Tools:** Remotion 4, Canvas 2D (2x resolution, no smoothing) for the particles, CSS 3D transforms and blur for the camera. No WebGL. Free. Built with Codex (default model gpt-6.1-terra, ChatGPT login) in four rounds from a visual reference.
**Status:** v1 done (round 4 polish). Quality notes below.

## Files
- `src/config.ts`: the file to edit (`copy`, `color`, `time`, `camera`, `particle`, `voice`, `ui`, `layout` per format, `fps`, `duration`).
- `src/index.tsx`: compositions `VoiceGlowInput-16x9` and `VoiceGlowInput-9x16`, panels, camera, cursor, springs, end card.
- `src/Particles.tsx`: the pixel spectrum, drawn on a canvas as a pure function of time.
- `src/voice.ts`: the seeded synthetic voice envelope and the transcript typing schedule.
- `examples/`: delivered 16:9 and 9:16 MP4s, contact sheets and full-size stills (tilt, thinking, hover, portrait tilt).

## Beat timeline (defaults, seconds; `config.time`)
| t | beat |
|---|---|
| 0.00-0.45 | idle input 'Ask Cresavo anything...', cursor already moving, clicks the sound button at 0.45 (button squishes) |
| 0.50-0.85 | panel springs open to 'Listening...', particle grid fires |
| 0.9-3.0 | transcript types 'Book a haircut with Sara on Friday' in step with the voice envelope |
| 1.1-2.7 | zoom + strong 3D tilt with depth of field (peak 2.0 s), then eases back |
| 3.0-3.3 | 'Thinking...', rainbow mound morphs to the sweeping cyan/blue/purple beam |
| 4.2 | result card snaps in (spring), input collapses to idle |
| 4.6-6.6 | hover: cursor travels along the edge, pixels bulge toward it and detach, slight push-in |
| 6.6-7.5 | three fast hard cuts (about 0.3 s each) with different crops/tilts: extreme close-up of the pixel grid, tilted wide of both panels, right-half close-up |
| 7.5-8.8 | flat end card (cresavo. / tagline / URL / licence line), 1.3 s |

## Technique
- **Deterministic voice:** `voice(t)` builds a seeded syllable train (durations 120-220 ms, strengths 0.55-1.0, a sine^0.65 envelope), modulated by a few sines, and derives 5 band levels that drive the lobes from the centre outward. No microphone, no Web Audio, no `Date.now`, no `performance.now`, no `requestAnimationFrame`; the transcript reveal is the integral of the same envelope, so letters appear in step with the "speech".
- **Pixel grid:** columns every `particle.step` px; each column's height is a gaussian mound (tallest in the centre) shaped by the band levels and a travelling ripple; cells are lit with a 4x4 Bayer ordered-dither threshold at the top edge (stippled look); hue runs along x and drifts with time; a faded bloom sits under the grid; `dustCount` pixels float above the peaks.
- **Thinking:** the same squares settle into a low continuous beam (`beamHeight`) with a moving bright centre (sweep) and a soft glow under the panel edge.
- **Hover:** a gaussian pull at the cursor x raises the grid and detaches a few pixels.
- **Camera:** one wrapper with perspective, rotateX/Y/Z and scale animated from `config.camera`; blur on the chat panel and the panel edges for depth of field; text stays readable.
- Everything is derived from `useCurrentFrame()`, so frames are deterministic and seekable.

## Parameters to change (`src/config.ts`)
| key | what |
|---|---|
| `copy` | brand, placeholder, status labels, transcript, greeting, header, Agent pill, result card lines, end card lines |
| `color` | background, panels, borders, text, accent, result card, bloom |
| `time` | click, open, type, tilt, peak, think, result, hover and end times plus transition durations |
| `cuts` | the jump-cut list: each cut is a hard camera change (start, end, zoom, rotations, origin) |
| `camera` | zoom, tilt angles, perspective, blur amounts, hover zoom (landscape and portrait values) |
| `particle` | step, size, rows, seed, mound height, beam height / sweep speed / hue range / glow, dust count, hue span and speed, dither matrix |
| `voice` | syllable count, durations, strengths |
| `ui` | panel sizes, button size, radius, font sizes, spring settings |
| `layout` | per-format frame size, panel widths, positions, camera origin |

Most geometry and voice constants are now in config.ts; a few UI offsets and decorative values are still inline in `index.tsx`/`Particles.tsx`, so a very different subject may need small source edits. Keep strings short so labels fit their buttons.

## Render
```bash
cd recipes/voice-glow-input
npm ci
npm run render:16x9     # remotion render src/index.tsx VoiceGlowInput-16x9 out/voice-glow-input-16x9.mp4 --gl=swangle --concurrency=4
npm run render:9x16
npx remotion still src/index.tsx VoiceGlowInput-16x9 out/tilt.png --frame=120 --gl=swangle   # 2.0 s tilt peak
# live preview GIF: ffmpeg -i out/voice-glow-input-16x9.mp4 -vf "fps=14,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" -loop 0 examples/preview.gif
```
`--gl=swangle` is harmless here (Canvas 2D needs no WebGL). On first run Remotion downloads its Chrome Headless Shell (free). Needs Node >= 20.

## QA checklist
1. Stills at 0.3 s (idle/click), 1.2 s (listening), 2.0 s (tilt peak), 3.6 s (thinking), 4.8 s (result), 5.5 s (hover), 7.4 s (end) in both formats; view them full size.
2. Zoom into the particle region: squares must be crisp with a stippled top edge, not mush.
3. DOF visible at the tilt peak (chat panel soft, input sharp); text readable; labels fit buttons.
4. 9:16: bottom 20% (y >= 1536) only background in all frames (max RGB deviation 0 from #0a0a0a); cursor and panel edges stay in frame at the tilt peak.
5. `ffprobe`: 8.8 s, 60 fps, right sizes. Contact sheet: `ffmpeg -i in.mp4 -vf "fps=4,scale=320:-1,tile=6x4" -frames:v 1 contact.png`.

## Known weaknesses (honest)
- The thinking beam is now clearly visible at normal size and sweeps left to right, but it is still a bit softer and shorter-glowing than the reference's; its glow stays mostly inside the panel edge.
- Flat shots are bigger (the 16:9 input panel is about 68% of the frame width) but still leave generous black margins; the 9:16 stack uses about 17-65% of the frame height because the bottom 20% must stay clear.
- The jump-cut ending is three cuts of the same scene; the reference's montage is faster and more varied.
- The voice is synthetic: it moves convincingly but has no real phoneme structure.
- A few UI offsets and decorative values are still inline. Stills are extracted from the encoded MP4, so they show compression. The GIF preview is 800 px wide with a 128-colour palette and shows banding in the dark gradients; use the MP4 for quality.

## Credits and licence note
- Inspired by Jakub Antalik's "Voice" demo (libraries.dev). **No code from it is used.**
- Licence finding (checked 2026-11-20): the npm package `voice-glow` (v0.5.0) and the GitHub repo Jakubantalik/Libraries.dev are **MIT**. But the dots/mosaic/lines looks, the Thinking (processing) beam, live transcript and emotion detection are paid "Libraries Pro" features, and the free package is real-time (microphone, `requestAnimationFrame`, `performance.now`), so it cannot drive a frame-by-frame render. Therefore the pixel spectrum, thinking beam, hover bulge and voice envelope here are written from scratch; the package is not installed or imported and no Pro feature is used.
- Inter: SIL Open Font License 1.1. Remotion: its own licence, check before selling renders (see root README).
