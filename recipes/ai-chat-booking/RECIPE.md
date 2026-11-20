# Recipe: ai-chat-booking ("Book through your AI assistant")

[![ai-chat-booking preview (looping)](examples/preview.gif)](examples/cresavo-openmotion-ai-booking-v2-16x9.mp4)

_Looping preview. Full quality: [16:9 MP4](examples/cresavo-openmotion-ai-booking-v2-16x9.mp4) · [9:16 MP4](examples/cresavo-openmotion-ai-booking-v2-9x16.mp4)._

**Looks like:** a calm light UI film. An AI chat window types "Book a haircut Thursday", the assistant answers with a booking proposal card, a cursor presses **Yes, book it**, the card turns into "Booked", the layout moves and a week calendar shows the new appointment block dropping into the slot, a toast confirms, then a warm end card ("cresavo. / More time. On your terms. / github.com/Cresavo/cresavo").
**Length / formats:** 8.6 s, 30 fps, silent. 16:9 (1920x1080) and 9:16 (1080x1920).
**Tools:** HyperFrames (HTML + one paused GSAP timeline per scene), made through OpenMotion. 100% free: no media generation, no paid keys, no audio.
**Status:** done (v2). Delivered examples in `examples/`.

## Files
- `src/build-v2.mjs`: the single source of truth. One design generates both formats (layout constants per format, seeded typing schedule). Writes `work-v2/<fmt>/{index.html,compositions/story.html,compositions/endcard.html}`.
- `work-v2/<fmt>/`: the generated HyperFrames projects (committed so the recipe renders without rebuilding). Includes `assets/gsap.min.js` and the Inter variable TTF (SIL OFL) used through `@font-face`.
- `NOTES-v2.md`: full build log, QA table, honest weaknesses.
- `qa-v2/16x9/`: full-size key frames of the delivered export.
- `examples/`: the delivered 16:9 and 9:16 MP4s and contact sheets.

## Render (no OpenMotion needed, plain HyperFrames CLI)
```bash
cd recipes/ai-chat-booking
npm install                 # installs hyperframes 0.9.7 (Apache-2.0)
npm run build               # optional: regenerate work-v2 from src/build-v2.mjs (output is byte-identical to the committed files)
npm run render:16x9         # -> out/ai-chat-booking-16x9.mp4  (about 10 s on the box)
npm run render:9x16
```
`HYPERFRAMES_NO_TELEMETRY=1` is set in the npm scripts. If you run `npx hyperframes ...` by hand, set it yourself. Reproducibility check done 2026-11-19: a fresh `npm install` + render gave a frame (t=4.3 s) with PSNR = infinity against the delivered MP4, i.e. bit-identical.

## OpenMotion setup (only if you want its editor/preview/export tooling)
OpenMotion (https://github.com/nexu-io/openmotion, Apache-2.0) is a local studio + MCP server on top of HyperFrames. The clip was made by creating two OpenMotion projects (16:9, 9:16), importing the system Inter TTF with `openmotion_import_assets`, saving `index.html` + the two scenes with `openmotion_edit_project`, previewing with `openmotion_open_preview` (lint: 0 errors) and exporting with `openmotion_export_request` (audio: silent). Rules we follow:
- **Telemetry off:** OpenMotion states that upstream engine telemetry and automatic experiments are disabled and its engine subprocess runs with `HYPERFRAMES_NO_TELEMETRY=1`. Keep that variable set for any direct HyperFrames call. Do not add telemetry to the repo.
- **Free vs paid:** the studio, MCP tools, preview, lint, silent export and all of this recipe are free and local. Only OpenMotion's media generation (e.g. Seedance video, GPT Image, ElevenLabs voice) needs paid provider keys. We do not use them by default and never without the owner's OK.
- Bring your own agent. Codex and Claude Code both work with the MCP server; commands are in the root README.

## Beat timeline (v2, seconds)
| t | beat |
|---|---|
| 0.00 | frame 0 already shows "Book a" typed, caret blinking (no lead-in) |
| 0.97 / 1.17 | typing done / message sent |
| 1.5-2.2 | typing dots, assistant reply, proposal card |
| 2.51 | cursor presses **Yes, book it** |
| 2.73-2.93 | buttons become "Booked" |
| 3.40 | layout move (16:9: chat slides left and scales to 0.8, calendar enters; 9:16: chat crops up, calendar drops in) |
| 4.0 | appointment block lands in the Thu 14:00 slot |
| 4.35-4.65 | toast "New booking · Haircut · Thu 14:00" |
| 6.3-7.35 | end card lands; hold still ~1.25 s |

## What to change for a new subject
Everything is in `src/build-v2.mjs`: copy strings (request text, proposal card title/time/stylist, toast, calendar title, staff chip, end card lines), colours (plum accent, background), the typing text (the seeded LCG makes cadence deterministic), and the `FORMATS` layout constants. After editing run `npm run build`, then render. Keep each name in ONE constant.

## Rules and lessons
- **Sara naming lesson:** v1 had the proposal card say "Anna" while the calendar block said "Sara". A viewer notices. v2 uses one stylist name everywhere and `grep Anna` must find nothing. Always define people/brand names once and reuse; grep for old names after changes. Names are fictional, no real customer data.
- **9:16 safe zone:** keep everything out of the bottom 20% (y >= 1536 of 1920). A first export slid the calendar through that zone; the fix was to make the calendar settle downwards into place (`cal.fromY` -24 instead of +200). QA method: compare rows y>=1536 against frame 0 across all frames; max delta should stay tiny.
- No vendor logos on the AI assistant mark (abstract ring + dot).
- Deterministic only: no Date.now, no unseeded random, no timers, no `repeat:-1`.
- Nothing is published without the owner's explicit yes.

## QA checklist
1. Render both formats; `ffprobe`: 8.6 s, 30 fps, correct dimensions, no audio.
2. Extract full-size frames at 0.05, 0.5, 0.95, 1.5, 2.2, 2.7, 3.3, 4.3, 5.5, 6.9, 8.4 s and LOOK at them (see `qa-v2/`).
3. Contact sheet: `ffmpeg -i in.mp4 -vf "fps=4,scale=480:-1,tile=6x6" -frames:v 1 contact.png`.
4. 9:16: bottom-20% check. 5. No clipped text, no old names (`grep -ri anna work-v2 src`).

## Known weaknesses (honest)
- "Booked" lands ~0.1 s later than the 2.7 s target; pace is fast (about 0.5 s to read the proposal card).
- 16:9 calendar phase shrinks the chat to 0.8x: card text ~22-27 px, under our >=28 px rule.
- The calendar is a stylised stand-in, not the real Cresavo component; data is fictional.
- Silent. The chip font is JetBrains Mono from the HyperFrames font cache. Lint warning `gsap_timeline_set_initial_hide` is harmless (frame 0 verified).
- Looks clean but "template-ish" next to the wave recipe; no refraction or glow effects.

## Credits and licences
HyperFrames: Apache-2.0. OpenMotion: Apache-2.0. GSAP (`assets/gsap.min.js`): GreenSock standard licence, free to use, check its terms before commercial redistribution of the library itself (the rendered video is fine). Inter: SIL Open Font License 1.1.
