# 09A — Hearts wept

| | |
|---|---|
| Time in song | 2:40.0–2:45.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | rain — slate blue drizzle, amber streetlamp orbs |
| Promo moment | no |
| Lyrics | නුහුරට හුරු හුළඟේ (F: In a wind grown used to the unfamiliar) / එහෙමයි හිත් හැඬුවේ (M: That is how our hearts wept) |

**Why this shot:** she leaves the light behind, then the push matches her breath tightening. Function: reaction. Motif: water (rain carries the tears); amber left behind; the song still unsung. Sound: male vocal "එහෙමයි හිත් හැඬුවේ" (2:41).

## Workflow
**Keyframe ready:** `images/09A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/09A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
[object Object], 50mm anamorphic. In a wet lane beneath distant courtyard lanterns, a young woman in a deep maroon silk saree stands head lowered in fine diagonal drizzle, her eyes wet and lips trembling.
Setting: wet lane outside the courtyard, distant amber streetlamp, dark foliage. Fine diagonal drizzle sparkling against the streetlamp, wet road shining.
Light: [object Object].
Look: slate blue drizzle, amber streetlamp orbs; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 120 words
```text
After the party she walks out of the courtyard gate in her maroon saree into the dark wet lane, toward us, the lanterns behind her, crying; she stops in the drizzle and tilts her head up; rain and tears run down her face. Her lips tremble and she swallows; wet lashes, a held breath, her saree end clutched in one hand. Fine diagonal drizzle sparkling against the streetlamp, wet road shining. Camera: she walks toward camera out of the gate; when she stops, a slow push-in with faint handheld tremor, 50mm anamorphic. Ends on her face upturned into the rain, eyes closed, tears and rain on her cheeks. Slate blue drizzle, amber streetlamp orbs, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
[object Object], 50mm anamorphic. Last frame of the shot: her face upturned into the rain, eyes closed, tears and rain on her cheeks.
Setting: wet lane outside the courtyard, distant amber streetlamp, dark foliage. Light: [object Object]. Look: slate blue drizzle, amber streetlamp orbs; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- rain carries the emotion; dry eyes with rain on the face, no tear drops
- steady temporal consistency, no flicker

**Risk:** medium (walk + stop + push in one clip; fallback two clips — walk-out, then face)
