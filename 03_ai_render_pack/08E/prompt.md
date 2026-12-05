# 08E — The hand comes down

| | |
|---|---|
| Time in song | 2:37.0–2:40.0 (3.0 s) |
| Generate | 5 s clip, trim to 3.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | verse2 — warm lantern bokeh trapped in cool teal evening |
| Promo moment | no |
| Lyrics | නුහුරට හුරු හුළඟේ (F: In a wind grown used to the unfamiliar) |

**Why this shot:** the moment passes in his body, not his face. Function: impact. Motif: the song not sung (the one chance gone). Sound: female vocal "නුහුරට හුරු හුළඟේ" begins over him (deliberate cross-cut; she sings the wind he walks into).

## Workflow
**Keyframe ready:** `images/08E_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/08E_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
[object Object], 85mm anamorphic. A man stands in cool evening shadow at the edge of the gathering, one hand resting still on an untouched glass, his other hand open at his side.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. The lantern beside him swings away in the breeze; the warmth leaves his face too.
Light: [object Object].
Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 87 words
```text
His fingers, which had been tapping the song's rhythm on the glass, stop and hang at his side, empty; he sets the untouched glass down and turns toward the gate. Fingers stop mid-rhythm, open, then close on nothing. The lantern beside him swings away in the breeze; the warmth leaves his face too. Camera: static, 85mm anamorphic. Ends on his hand at his side, the glass set down, his face in cool shadow. Warm lantern bokeh trapped in cool teal evening, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
[object Object], 85mm anamorphic. Last frame of the shot: his hand at his side, the glass set down, his face in cool shadow.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Light: [object Object]. Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- guests only as soft dark silhouettes and bokeh, no readable faces
- steady temporal consistency, no flicker

**Risk:** low (single, simple hand move)
