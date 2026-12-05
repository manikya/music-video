# 10B — She walks the tide line

| | |
|---|---|
| Time in song | 2:53.0–2:58.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | final — violet-blue opening to pale rose-gold, quiet, not happy |
| Promo moment | no |
| Lyrics | අප අපම රවටනා... (F: We deceive ourselves…) |

**Why this shot:** we travel with her along the water at dawn; this is the last sea shot before 2:58. Function: establish. Motif: sea at her feet. Sound: female vocal "අප අපම රවටනා...".

## Workflow
**Keyframe ready:** `images/10B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/10B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 50mm anamorphic. A wide dawn shoreline frame holds a woman mid-step along the tide line, arms folded tight across her chest and her long skirt lifted by wind.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Dawn surf sliding up the sand around her feet.
Light: [object Object].
Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 64 words
```text
Far below on the cove she walks slowly along the tide line at dawn, saree end in the wind. Arms folded tight across her chest. Dawn surf sliding up the sand around her feet. Camera: lateral tracking with her, 50mm anamorphic. Ends on her walking left to right, waves behind. Violet-blue opening to pale rose-gold, quiet, not happy, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 50mm anamorphic. Last frame of the shot: her walking left to right, waves behind.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Light: [object Object]. Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
