# 07E — Flame to lanterns

| | |
|---|---|
| Time in song | 2:13.0–2:17.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | environment (used to pick the model in Stage 4) |
| Characters | none  |
| Section / grade | interlude2 — black with a single amber flame |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the defocus turns the flame into a bokeh circle, then matches to lanterns. Function: transition. Motif: amber circle → courtyard lantern bokeh (match cut). Sound: strings resolve into verse 2.

## Workflow
**Keyframe ready:** `images/07E_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/07E_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
, 60mm anamorphic. A narrow oil-lamp flame fills the macro frame against black, its soft amber halo contained within a small circle of darkness.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. The draft, the oil running low.
Light: [object Object].
Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 59 words
```text
The flame bends in a draft and gutters; the blur becomes a circle of light. The flame narrows, leans, steadies for a moment, then softens. The draft, the oil running low. Camera: static, focus slowly softens, 60mm anamorphic. Ends on one soft amber bokeh circle on black. Black with a single amber flame, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
, 60mm anamorphic. Last frame of the shot: one soft amber bokeh circle on black.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Light: [object Object]. Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- steady temporal consistency, no flicker

**Risk:** low
