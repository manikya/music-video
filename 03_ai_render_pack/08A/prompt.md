# 08A — Her social role

| | |
|---|---|
| Time in song | 2:17.0–2:24.0 (7.0 s) |
| Generate | 10 s clip, trim to 7.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F, P — attach characters/F.md identity |
| Section / grade | verse2 — warm lantern bokeh trapped in cool teal evening |
| Promo moment | no |
| Lyrics | රහසින් බැඳුනා නම් කවුරුවත් ජීවන ගමනේ (F: If someone binds themselves in secret on life's journey) |

**Why this shot:** matches the 07E bokeh, then she is stuck in place and the camera stays fixed too. Function: power. Motif: lantern bokeh (amber); frames within frames (pillars, guests). Sound: female vocal "රහසින් බැඳුනා නම්...".

## Workflow
**Keyframe ready:** `images/08A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/08A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
HER MOTHER: her mother. Never show her face. Only a hand and shoulder, or out of focus; wearing muted green/grey cotton saree with blouse.
[object Object], 85mm anamorphic. At a lantern-lit courtyard gathering, a young woman stands beside her mother's cropped shoulder, twisting her saree end while soft, faceless guest silhouettes bracket the frame.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Guests crossing in front of her, briefly blocking her.
Light: [object Object].
Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 91 words
```text
An evening family gathering under hanging lanterns; she stands beside her parents (her mother's shoulder only), the prospective groom's family soft, faceless and out of focus around them, greeting guests, smiling on autopilot. Nodding, a smile that doesn't reach her eyes, fingers twisting her saree end. Guests crossing in front of her, briefly blocking her. Camera: static; opens on lantern bokeh that resolves into focus on her, 85mm anamorphic. Ends on her face between two passing guests. Warm lantern bokeh trapped in cool teal evening, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
HER MOTHER: her mother. Never show her face. Only a hand and shoulder, or out of focus; wearing muted green/grey cotton saree with blouse.
[object Object], 85mm anamorphic. Last frame of the shot: her face between two passing guests.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Light: [object Object]. Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- her mother is seen only as a hand, shoulder or the edge of a saree; her face stays out of frame
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- guests only as soft dark silhouettes and bokeh, no readable faces
- steady temporal consistency, no flicker

**Risk:** medium (guests); keep them soft foreground passes, 4-6 guests only, the groom's family faceless and out of focus, no readable faces
