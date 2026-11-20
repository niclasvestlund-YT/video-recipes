# video-recipes

Reusable, reproducible recipes for short product videos. Each recipe is a small project with its source, a `RECIPE.md` (look, beats, technique, parameters, render commands, QA checklist, known weaknesses, credits) and `examples/` with real outputs. The idea: say **"make <subject> with recipe <name>"** and an agent can do it from the repo alone.

## Recipes

| recipe | looks like | length | formats | tools | status |
|---|---|---|---|---|---|
| [`ui-wave-transition`](recipes/ui-wave-transition/RECIPE.md) | Black canvas, dark UI cards; cursor press, then a thick glass-lens wave (refraction, cyan/orange fringes) rolls across the card and carries it to a glowing "reward" state; second horizontal wave on a pill; end card. Premium, product-launch feel. | 8 s, 60 fps, silent | 16:9, 9:16 | Remotion 4, custom WebGL shader, Chrome `--gl=swangle`; built with Codex (gpt-6.1-terra) | v4 done, content in one config file, free |
| [`ai-chat-booking`](recipes/ai-chat-booking/RECIPE.md) | Light, calm UI film: AI chat types a request, proposal card, cursor presses Yes, "Booked", layout moves, calendar block drops in, toast, warm end card. Clean, informative, template-ish. | 8.6 s, 30 fps, silent | 16:9, 9:16 | HyperFrames (HTML + GSAP) via OpenMotion; plain `hyperframes render` works too | v2 done, free, verified bit-identical re-render |
| [`voice-glow-input`](recipes/voice-glow-input/RECIPE.md) | Dark voice-input panel; a dense grid of tiny crisp rainbow pixels acts as an audio spectrum, 3D tilt with depth of field, 'Thinking...' turns it into a cyan/blue/purple beam, result card snaps in, pixels bulge toward the hovering cursor. | 8.8 s, 60 fps, silent | 16:9, 9:16 (bottom 20% clear) | Remotion 4, Canvas 2D, seeded synthetic voice (deterministic); built with Codex (gpt-6.1-terra) | v1 done, config-driven, free |

Example outputs live in each recipe's `examples/`.

## Live previews

Looping previews (GIF, 800 px). Click one to open the full 16:9 MP4; 9:16 versions are in each recipe's `examples/`.

| | | |
|:--:|:--:|:--:|
| [![ui-wave-transition](recipes/ui-wave-transition/examples/preview.gif)](recipes/ui-wave-transition/examples/cresavo-waves-v4-16x9.mp4) | [![ai-chat-booking](recipes/ai-chat-booking/examples/preview.gif)](recipes/ai-chat-booking/examples/cresavo-openmotion-ai-booking-v2-16x9.mp4) | [![voice-glow-input](recipes/voice-glow-input/examples/preview.gif)](recipes/voice-glow-input/examples/voice-glow-input-16x9.mp4) |
| **ui-wave-transition** | **ai-chat-booking** | **voice-glow-input** |

## How to ask for a new video
> make **<subject>** with recipe **<name>**

Examples: "make a barber shop booking video with recipe ui-wave-transition"; "make the same chat-booking clip for a dentist with recipe ai-chat-booking".

The agent should: (1) read `recipes/<name>/RECIPE.md`; (2) change only the parameter file(s) it names (`src/config.ts` for the wave recipe, `src/build-v2.mjs` for chat-booking); (3) render both formats; (4) run the QA checklist and look at full-size frames; (5) deliver MP4s + contact sheet and an honest weakness list; (6) publish nothing. `templates/codex-brief.md` is a ready brief.

## Shared rules
- **Free only by default.** No paid services or API keys without the owner's explicit OK. Paid-only things (OpenMotion media generation: Seedance, GPT Image, ElevenLabs) are never used unless asked.
- **Codex** for code and build work, with the ChatGPT login and never the API key:
  `env -u OPENAI_API_KEY codex exec -c model_reasoning_effort=high --dangerously-bypass-approvals-and-sandbox -C <recipe dir> "<brief>"`.
  Default model is **gpt-6.1-terra**. The GPT-6.2 "astra"/"sol" names are rejected on a ChatGPT login ("model not supported when using Codex with a ChatGPT account").
- **Claude Code** for frontend and film work when wanted: `env -u ANTHROPIC_API_KEY -u OPENAI_API_KEY claude -p "<brief>" --dangerously-skip-permissions`.
- **Verify before delivering.** Render, build a contact sheet (`ffmpeg -i in.mp4 -vf "fps=4,scale=320:-1,tile=6x6" -frames:v 1 contact.png`) and open full-size frames at the key moments. Do not claim visual quality that was not looked at. Check `ffprobe` duration/fps/size.
- **9:16 safe zone:** keep everything important out of the bottom 20% of the frame (platform UI).
- **Nothing is published without the owner's own yes.** No pushing, posting, uploading or deploying.
- **No secrets.** Never put keys, `.env` files or passwords in the repo. Use fictional names and data only.
- **Briefing style that worked:** outcome first, then a measured critique of the last render (what is wrong, in numbers), explicit timings and sizes, "persist and verify", up to 3 iterations. See each recipe's `reference-notes/` or `templates/codex-brief.md`.

## Licences (read before selling renders)
- **This repo:** MIT, see [`LICENSE`](LICENSE). MIT covers this repo's own code and docs only. Third-party parts keep their own licences, listed below. The example renders in `examples/` are demo assets.
- **Remotion** (used by `ui-wave-transition`): not MIT. It has its own licence: individuals and small companies can use it free, even commercially, while larger companies need a paid company licence. The terms change over time. **Check the current terms at https://www.remotion.pro/license against your own company before selling renders or delivering them to clients.**
- **HyperFrames / OpenMotion** (used by `ai-chat-booking`): Apache-2.0. OpenMotion: https://github.com/nexu-io/openmotion.
- **GSAP** (bundled minified in `ai-chat-booking/work-v2/*/assets`): GreenSock's own licence, free to use; check its terms before redistributing the library itself.
- **voice-glow-input** is inspired by Jakub Antalik's "Voice" demo (libraries.dev). His npm package `voice-glow` is MIT, but its pixel/dots looks and the thinking beam are paid Pro features and it is real-time, so none of it is used; the effect here is written from scratch.
- **Inter** font: SIL Open Font License 1.1 (The Inter Project Authors). The font files bundled in `ai-chat-booking/work-v2` stay under the OFL.

## Repo notes
- Size is small (about 15 MB), so MP4s are committed directly. If the repo grows past ~150 MB, keep only the 16:9 example MP4 per recipe plus contact sheets.
- `node_modules/`, `out/` and `renders/` are git-ignored. Run `npm ci` / `npm install` inside a recipe folder before rendering.
- Layout: `recipes/<name>/{RECIPE.md, src, package.json, examples, ...}`, `templates/`.
