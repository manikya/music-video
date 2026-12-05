# 10C — The landline

| | |
|---|---|
| Time in song | 2:58.0–3:04.0 (6.0 s) |
| Generate | 10 s clip, trim to 6.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | final — violet-blue opening to pale rose-gold, quiet, not happy |
| Promo moment | no |
| Lyrics | නිම් හිම් නැති දුර සිතුම් සාගරේ (M: In an endless ocean of distant thoughts) |

**Why this shot:** from here on there is no sea: the night closes in on her house. Function: power. Motif: frames within frames; a call we never learn the end of. Sound: male chorus "නිම් හිම් නැති දුර සිතුම් සාගරේ".

## Workflow
**Keyframe ready:** `images/10C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/10C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 50mm anamorphic. At night a young woman in a simple cotton skirt and blouse sits at a small table beside an old landline telephone with a coiled cord, one lamp lighting her wet face, her hand on the receiver.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. One lamp, dark window behind her, the coiled cord trembling in her hand.
Light: [object Object].
Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 93 words
```text
Night in her room: she sits by a small table with an old landline telephone, her hand hovering over the receiver; she hesitates, then lifts it and begins to dial, crying. Her finger stops over the dial, goes on; her breath catches. One lamp, dark window behind her, the coiled cord trembling in her hand. Camera: slow push-in toward her, static handheld breath, 50mm anamorphic. Ends on the receiver lifted, her finger on the dial, tears on her cheeks. Violet-blue opening to pale rose-gold, quiet, not happy, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 50mm anamorphic. Last frame of the shot: the receiver lifted, her finger on the dial, tears on her cheeks.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Light: [object Object]. Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (hand on phone, crying); keep the dial simple, no readable numbers
