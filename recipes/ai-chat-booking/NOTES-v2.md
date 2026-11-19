# Cresavo v2: "Book through your AI assistant" (OpenMotion / HyperFrames native)

Built 2026-11-19. v2 is a faster, shorter cut of the v1 film. It is silent, **8.6 s** long at 30 fps (258 frames) and comes in two formats. 

## Deliverables

| File | Spec | sha256 |
| --- | --- | --- |
| `examples/cresavo-openmotion-ai-booking-v2-16x9.mp4` | 1920×1080, 30 fps, 258 frames, 8.6 s, h264, no audio | `f7b2c007dfd6b971859aeb09113ddfd0129125665b8fdcae6d9c6938fa908cc7` |
| `examples/cresavo-openmotion-ai-booking-v2-9x16.mp4` | 1080×1920, 30 fps, 258 frames, 8.6 s, h264, no audio | `5297aa72d18b69e8f3db15ccd669a242b48ca6d587b95cb27b3e611115446b48` |
| `examples/cresavo-openmotion-ai-booking-v2-16x9-contact.png` | fps=4 contact sheet, `scale=480:-1,tile=6x6` (35 tiles) | |
| `examples/cresavo-openmotion-ai-booking-v2-9x16-contact.png` | fps=4 contact sheet, `scale=300:-1,tile=9x4` (35 tiles) | |

Both MP4s are byte-for-byte copies of the OpenMotion export files. Every automatic technical check passed for both:
- container, codec, dimensions and fps
- duration 8.6 s
- full decode of 258 frames
- seeking to the first, middle and last frame
- silent-audio policy

An agent visual review was recorded on each final job (`record_review`, passed).

## OpenMotion projects

Two local OpenMotion projects (16:9 and 9:16) were created from the generated sources and exported silently. Their managed project directories are not part of this repo; `work-v2/<fmt>/` holds the same HyperFrames sources.

## What changed vs v1

Creative changes, already present in `src/build-v2.mjs` / `work-v2/` before this pass:
- **8.6 s total instead of 16.5 s.** The story scene runs 0–6.9 s and the end card 6.3–8.6 s.
- **No lead-in.** Frame 0 already shows "Book a" typed. Typing finishes at 0.97 s and the message is sent at 1.17 s.
- **Tighter beats:**
  - reply and proposal card around 1.8–2.2 s
  - Yes press at 2.51 s
  - Booked at 2.73–2.93 s
  - layout move at 3.40 s
  - booking lands at 4.0 s and the toast at about 4.35–4.65 s
  - end card fully landed by about 7.35 s, then held still for about 1.25 s
- **The stylist is now Sara everywhere:** the card, the "Booked" line and the calendar staff chip. "Anna" appears nowhere. The toast reads "New booking · Haircut · Thu 14:00".
- **9:16:** the calendar is shorter (09–16) and kept out of the bottom 20%.

Changes made in this pass:
1. **Font paths.** `FONTS` in `src/build-v2.mjs` now points at the new projects' Inter assets: `39607224-….ttf` (16:9) and `f38c8956-….ttf` (9:16). The fonts were imported with `openmotion_import_assets` from the system Inter variable TTF, as in v1, and copied into `work-v2/<fmt>/assets/fonts/`. The gsap asset is identical to v1. The pre-change generated files are kept in `work-v2-pre-om/`, and the pre-change script in `src/build-v2.pre-openmotion.mjs`.
2. **9:16 bottom-20% fix (found in QA).** The first 9:16 export slid the calendar in from +200 px below. During 3.53–3.70 s the calendar body reached y≈1667, well inside the bottom 20%. Its resting drop shadow also reached y≈1546. Fix in `src/build-v2.mjs` (9:16 layout only):
   - `cal.top` changed from 740 to 728
   - `cal.fromY` changed from +200 to −24, so the calendar settles down 24 px into place and never passes its resting edge

   16:9 output is byte-identical after regenerating. Only `compositions/story.html` was re-saved to the 9:16 project (v3 → v4) and re-exported.

## Process

- Saved `index.html`, `compositions/story.html` and `compositions/endcard.html` with `openmotion_edit_project` (`presentation: background`, explicit expectedRevision/VersionId). After each save, `cmp` showed the managed files are **byte-identical** to `work-v2/<fmt>/`.
- `openmotion_open_preview` lint preflight: **0 errors** on both. There is 1 warning: `gsap_timeline_set_initial_hide` for `tl.set("#st-ph",{opacity:0},0)`. In theory frame 0 could show the "Ask anything" placeholder. I checked frame 0 of both final MP4s: the placeholder is not shown, and "Book a" plus the caret render correctly. I left the warning unfixed to avoid changing the source.
- Exports ran one at a time with silent audio. I polled the jobs to completion and checked that verification passed.

## QA (from the final MP4s)

Full-size frames are in `qa-v2/16x9` and `qa-v2/9x16`: `frame0.png` plus `t{0.05,0.5,0.95,1.5,2.2,2.7,3.3,4.3,5.5,6.9,8.4}.png`. I viewed all of them.

| t (s) | Shows |
| --- | --- |
| 0 / 0.05 | "Book a" typed, caret, send button active |
| 0.5 | "Book a haircu" |
| 0.95 | "Book a haircut Thursda" (done at 0.97) |
| 1.5 | user bubble sent, typing dots |
| 2.2 | reply plus proposal card ("with Sara · Studio Lind"), cursor arriving |
| 2.7 | cursor pressing **Yes, book it** (press at 2.51; "Booked" fades in 2.73–2.93, so it is about 0.1 s later than the "~2.7" target) |
| 3.3 | Booked · Thu 14:00 with Sara, plus the `create_booking ✓` chip |
| 4.3 | calendar (Sara, week of 23 Nov) with plum Haircut block on Thu 14:00 |
| 5.5 | same, plus the "New booking · Haircut · Thu 14:00" toast |
| 6.9 | end card mid-landing (the GitHub line is still fading) |
| 8.4 | end card fully landed and still |

Other checks:
- **Clipping and names:** nothing is clipped. `grep Anna` finds nothing in either project, `work-v2` or `src/build-v2.mjs`.
- **9:16 bottom-20% check:** I compared rows y≥1536 against frame 0 across all 258 frames of the final MP4.
  - The calendar and toast never enter that region.
  - The worst residual is Δ8/255 at 6.37 s, caused by the end-card background cross-fading over the gradient wash.
  - The outer drop-shadow fringe reaches y≈1542 at Δ≤5/255. It is invisible.
- **Contact sheets:** the method is the same as v1 at fps=4. Both are readable.

## Honest weaknesses

1. **Booked lands at about 2.8 s, not 2.7 s.** At t=2.7 the frame still shows the press. It is within tolerance, but it is a beat later than the spec.
2. **The 16:9 calendar phase still shrinks the chat to 0.8×.** Card text is about 22–27 px, which is under the ≥28 px rule. This is inherited from v1 and was not redesigned.
3. **The 9:16 fix changes the entry motion slightly.** The calendar now settles down 24 px instead of rising 200 px from below. It reads as a "drop in" that matches the booking block's own drop. The calendar also sits 12 px higher, so it covers 12 px more of the cropped chat. The tool chip stays clear: the gap went from about 51 px to about 39 px.
4. **The bottom 20% of the 9:16 is empty after the calendar arrives,** and the top of the chat phase is a little sparse. Both are deliberate (kept clear for platform UI), but some vertical space is unused.
5. **The pace is fast.** About 0.5 s of proposal-card reading time before the cursor arrives may be too short for first-time viewers. The end-card hold is about 1.25 s.
6. **The `index.html` <title> still says "(16:9)" / "(9:16)" without "v2".** It is not visible in the render and was left as generated (no redesign).
7. **The lint warning `gsap_timeline_set_initial_hide`** remains (see Process). It is harmless in this render engine, as verified on frame 0.
8. **Silent, and the chip font is JetBrains Mono from the HyperFrames font cache.** Both are the same as v1. The calendar is still a stylised take on the calendar, not the real Cresavo component, and its appointment data is fictional.
9. **The editor panel was not shown in a host browser.** This session has no browser panel. The preview was prepared and lint passed, but no display receipt was recorded.

No paid keys, no media generation (`openmotion_media_use` unused), no secrets or .env, and nothing published, pushed or deployed.
