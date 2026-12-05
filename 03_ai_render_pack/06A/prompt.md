# 06A — Narrow bed

| | |
|---|---|
| Time in song | 1:43.0–1:48.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | verse1_end — cold desaturated blue-black |
| Promo moment | no |
| Lyrics | මා අද තනි යහනේ (F: Today I lie on a lonely bed) |

**Why this shot:** the room grows around her; she grows smaller in it. Function: aftermath. Motif: bed posts and window slats framing her (frames within frames). Sound: female vocal "මා අද තනි යහනේ"; under it, her barely audible hum.

## Workflow
**Keyframe ready:** `images/06A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/06A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple long pale cotton nightdress; small gold stud earrings (no ring, no wedding band).
, 40mm anamorphic. A wide moonlit bedroom frames a young woman seated on the edge of a narrow girlhood bed, hands in her lap and one thumb at her gold stud earring, lips softly parted.
Setting: her heritage bedroom. Narrow four-poster girlhood bed, tall slatted windows, sheer curtains. Sheer curtains breathing in the night breeze; the quiet, moonlit room around her.
Light: [object Object].
Look: cold desaturated blue-black; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 86 words
```text
She sits on the edge of her narrow girlhood bed, hands in her lap, humming softly under her breath, her thumb resting on her gold stud earring. Thumb touching her gold stud earring; her lips barely moving with a hummed melody. Sheer curtains breathing in the night breeze; the quiet, moonlit room around her. Camera: slow backward dolly-out, 40mm anamorphic. Ends on a small figure on the edge of a narrow bed, the moonlit room around her. Cold desaturated blue-black, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple long pale cotton nightdress; small gold stud earrings (no ring, no wedding band).
, 40mm anamorphic. Last frame of the shot: a small figure on the edge of a narrow bed, the moonlit room around her.
Setting: her heritage bedroom. Narrow four-poster girlhood bed, tall slatted windows, sheer curtains. Light: [object Object]. Look: cold desaturated blue-black; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
