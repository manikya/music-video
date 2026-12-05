# 03D — Sleepless night

| | |
|---|---|
| Time in song | 0:54.5–0:59.5 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | chorus1 — moon-silver and navy, no warmth |
| Promo moment | no |
| Lyrics | රැය නොනිදා ගෙවුනා (F: The night passed sleepless) |

**Why this shot:** the chorus builds instead of resting; the push keeps closing in. Function: reaction. Motif: horizon behind her, same sea as his window. Sound: female vocal "රැය නොනිදා ගෙවුනා".

## Workflow
**Keyframe ready:** `images/03D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/03D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. A close three-quarter view holds a young woman with her head against a timber window frame at night, loose hair across her cheek, lips barely parted, moonlight on her face.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Night wind through the open shutters, moonlight on her cheek.
Light: [object Object].
Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 83 words
```text
Sleepless, she leans her head against the window frame, wind from the open shutter lifting strands of her hair across her face; she doesn't brush them away. Lips part, she breathes in once and holds it. Night wind through the open shutters, moonlight on her cheek. Camera: slow push-in toward her eyes, 85mm anamorphic. Ends on her eyes on the dark horizon, hair across her cheek, her head resting on the frame. Moon-silver and navy, no warmth, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. Last frame of the shot: her eyes on the dark horizon, hair across her cheek, her head resting on the frame.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Light: [object Object]. Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
