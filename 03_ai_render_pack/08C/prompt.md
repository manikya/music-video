# 08C — Eyes lock

| | |
|---|---|
| Time in song | 2:28.0–2:33.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | two-character (used to pick the model in Stage 4) |
| Characters | M, F — attach characters/M.md, characters/F.md identity |
| Section / grade | verse2 — warm lantern bokeh trapped in cool teal evening |
| Promo moment | yes — keep the key action in a centre 9:16 crop |
| Lyrics | නුහුරු හැඟුම් සලිත සිතුම් මා හද කළඹාවී (M: Unfamiliar feelings, trembling thoughts stir my heart) |

**Why this shot:** his look reaches her, and the focus follows it. Function: shift. Motif: amber bokeh between them; the song under his fingers (the one thing he can never sing to her). Sound: male vocal "නුහුරු හැඟුම් සලිත සිතුම්...".

## Workflow
**Keyframe ready:** `images/08C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/08C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
[object Object], 200mm anamorphic. Over a blurred man's shoulder and a dark hand on a glass, a young woman stands across lantern bokeh with her gaze raised and head slightly lowered.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Lantern bokeh and passing guests between them.
Light: [object Object].
Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 101 words
```text
Past his blurred shoulder, across the crowd, she looks up and their eyes lock; his fingers, tapping the rhythm of the song on the glass at his side, go still. Her breath catches; her lips part; his fingertips beat a slow rhythm on the glass, then stop. Lantern bokeh and passing guests between them. Camera: slow push-in past his shoulder, rack focus onto her eyes, 200mm anamorphic. Ends on her eyes sharp, his shoulder and the still hand on the glass a dark blur at frame right. Warm lantern bokeh trapped in cool teal evening, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
[object Object], 200mm anamorphic. Last frame of the shot: her eyes sharp, his shoulder and the still hand on the glass a dark blur at frame right.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Light: [object Object]. Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- the two of them never touch; distinct body separation between them
- guests only as soft dark silhouettes and bokeh, no readable faces
- steady temporal consistency, no flicker

**Risk:** low (she is a single in focus)
