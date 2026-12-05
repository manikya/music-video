# 10D — No one answers

| | |
|---|---|
| Time in song | 3:04.0–3:09.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | final — violet-blue opening to pale rose-gold, quiet, not happy |
| Promo moment | yes — keep the key action in a centre 9:16 crop |
| Lyrics | නිම් හිම් නැති දුර සිතුම් සාගරේ (M: In an endless ocean of distant thoughts) |

**Why this shot:** the wait is the drama: we never learn whom she called. Function: impact. Motif: the call that goes nowhere. Sound: male chorus repeat; the piano line from the cliff plays faintly, once.

## Workflow
**Keyframe ready:** `images/10D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/10D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. In close-up a young woman holds an old telephone receiver to her ear, her eyes closed and tears on her cheek in warm lamplight.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. The faint ring tone in the silence, the lamp ticking.
Light: [object Object].
Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 84 words
```text
The receiver at her ear, tears falling; she waits and waits, and no one answers; her shoulders sink. Her eyes close, tears run, she presses the receiver tighter to her ear and then eases it away a little. The faint ring tone in the silence, the lamp ticking. Camera: static; a beat of stillness first, 85mm anamorphic. Ends on the receiver still at her ear, her face crumpled with tears. Violet-blue opening to pale rose-gold, quiet, not happy, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. Last frame of the shot: the receiver still at her ear, her face crumpled with tears.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Light: [object Object]. Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low-medium (receiver and hand); keep it simple
