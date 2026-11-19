# How this recipe was built (briefing pattern)

The wave video came out of four Codex rounds. The pattern is reusable for any motion recipe:

1. **Round 1, structure.** Outcome first: length, formats, the beats (wide shot, macro, press, wave, reward state, second macro, end card), exact on-screen copy, typography (Inter), imagery rules (all UI built in code, no stock), constraints (free tools only, no keys, nothing published). Ask Codex to assume and persist, then render and look at frames.
2. **Round 2, measured critique.** Review the render yourself and brief the next round with numbers: "the card fills 25% of the frame width, should be 80-90% of the height"; "the wave is under 0.3 s, should be about 1.2 s"; "text ghosting mid-wave, swap per element instead of cross-fading".
3. **Round 3, real effect.** Replace the cheap trick (clipped, blurred DOM copies) with a WebGL shader that samples the card as a texture: cylinder lens profile, RGB-split chromatic aberration, rim light, rounded-rect clip, per-element state swap, animated glow.
4. **Round 4, pace and polish.** Tighten timing (wide shot at most 0.8 s, press by 1.2 s, 8 s total), fix label fit in the small pill button, restore fringes, brighten the glow, remove swap seams, keep 9:16 unstretched.
5. **Round 5, parametrise.** Move all content, colours and timings into `src/config.ts`; baseline stills before the refactor and pixel-compare after (max difference must be 0).

Rules for every round: view full-size frames at the key moments and a 10-15 fps strip of each wave, iterate at most three times, report weaknesses honestly, no API keys, nothing published.
