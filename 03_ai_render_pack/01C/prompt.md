# 01C — A figure on the sand

| | |
|---|---|
| Time in song | 0:11.0–0:17.0 (6.0 s) |
| Generate | 10 s clip, trim to 6.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | intro — indigo and teal, one small amber practical |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the space is still; only the wind and her saree move. Function: establish. Motif: water at her feet. Sound: waves, flute phrase.

## Workflow
**Keyframe ready:** `images/01C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/01C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 35mm anamorphic. In a low wide view, a tiny woman stands at the waterline in profile, her saree end held sideways by wind above mirror-wet sand and shallow foam.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Wind flattening the shallow foam, wet sand reflecting the sky.
Light: [object Object].
Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 65 words
```text
Far down the wet beach a woman stands still at the waterline; the end of her saree lifts in the wind. She doesn't move while everything around her does. Wind flattening the shallow foam, wet sand reflecting the sky. Camera: static, 35mm anamorphic. Ends on tiny silhouette, the saree end streaming sideways. Indigo and teal, one small amber practical, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 35mm anamorphic. Last frame of the shot: tiny silhouette, the saree end streaming sideways.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Light: [object Object]. Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low (silhouette, identity not needed)
