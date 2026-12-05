# 03C — The waves sob

| | |
|---|---|
| Time in song | 0:50.0–0:54.5 (4.5 s) |
| Generate | 5 s clip, trim to 4.5 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | chorus1 — moon-silver and navy, no warmth |
| Promo moment | no |
| Lyrics | රළ පෙළ ඉකි ගසනා (F: The waves sob) |

**Why this shot:** the water does the moving; her tear is the only sound. Function: detail. Motif: water reaching her from a distance. Sound: female vocal "රළ පෙළ ඉකි ගසනා", wave hiss.

## Workflow
**Keyframe ready:** `images/03C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/03C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 40mm anamorphic. At a night window a young woman's profile is lit by silver moonlight, her eyes on the breaking waves far below, one tear on her cheek.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Foam hissing far below, cold air at the glass.
Light: [object Object].
Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 90 words
```text
Waves break on the rocks below in moonlight, seen from her window; her eyes follow them and a tear runs down her cheek as she does not look away. Her lip trembles once; a single tear tracks down her cheek. Foam hissing far below, cold air at the glass. Camera: static; cut to the moonlit waves below in the second half, 40mm anamorphic. Ends on her profile in the window, the moonlit surf below, the tear on her cheek. Moon-silver and navy, no warmth, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 40mm anamorphic. Last frame of the shot: her profile in the window, the moonlit surf below, the tear on her cheek.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Light: [object Object]. Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
