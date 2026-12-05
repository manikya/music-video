# 10E — The dark sea again

| | |
|---|---|
| Time in song | 3:09.0–3:12.0 (3.0 s) |
| Generate | 5 s clip, trim to 3.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | final — violet-blue opening to pale rose-gold, quiet, not happy |
| Promo moment | no |
| Lyrics | රළ පෙළ ඉකි ගසනා (F: The waves sob) |

**Why this shot:** the camera rises with her gaze, from the phone to the dark sea. Function: shift. Motif: the sea she can see and he cannot. Sound: female vocal "රළ පෙළ ඉකි ගසනා".

## Workflow
**Keyframe ready:** `images/10E_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/10E_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 38mm anamorphic. A young woman at night holds an old receiver to her ear and looks out of her window at the dark moonlit sea, her face half lamplit, half silver.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Far surf under the moon, the cord stretched across the table.
Light: [object Object].
Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 91 words
```text
Still holding the receiver to her ear, she turns and looks out of her window at the dark sea. Her head turns slowly to the window, tears on her cheek, the receiver still at her ear. Far surf under the moon, the cord stretched across the table. Camera: slow tilt from the receiver at her ear to the window and the sea beyond, 38mm anamorphic. Ends on her face turned to the window, the dark sea beyond. Violet-blue opening to pale rose-gold, quiet, not happy, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 38mm anamorphic. Last frame of the shot: her face turned to the window, the dark sea beyond.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Light: [object Object]. Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
