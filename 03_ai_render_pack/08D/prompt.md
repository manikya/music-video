# 08D — The hand

| | |
|---|---|
| Time in song | 2:33.0–2:37.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F, P — attach characters/F.md identity |
| Section / grade | verse2 — warm lantern bokeh trapped in cool teal evening |
| Promo moment | yes — keep the key action in a centre 9:16 crop |
| Lyrics | නුහුරු හැඟුම් සලිත සිතුම් මා හද කළඹාවී (M: Unfamiliar feelings, trembling thoughts stir my heart) |

**Why this shot:** stillness before the break. Function: impact. Motif: her mother's hand (obstacle made visible); amber left behind on her hair, not her face. Sound: line ends; strings thin out.

## Workflow
**Keyframe ready:** `images/08D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/08D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
HER MOTHER: her mother. Never show her face. Only a hand and shoulder, or out of focus; wearing muted green/grey cotton saree with blouse.
[object Object], 85mm anamorphic. A young woman stands in shadowed profile with eyes lowered while an unidentified older woman's hand rests on her shoulder, warm lantern rim light outlining her hair.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. The weight of the hand; a guest wiping across the frame; the warm bokeh between them goes out.
Light: [object Object].
Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 103 words
```text
Her mother's hand settles on her shoulder; she breaks the look and turns her face away; a guest crosses the frame and blocks the lantern between them; she keeps her eyes on the ground. Shoulder stiffens under the hand, eyes close for a beat, she turns, swallows. The weight of the hand; a guest wiping across the frame; the warm bokeh between them goes out. Camera: static; a pause, then the hand, 85mm anamorphic. Ends on her profile turned away, eyes down, her mother's hand still on her shoulder. Warm lantern bokeh trapped in cool teal evening, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
HER MOTHER: her mother. Never show her face. Only a hand and shoulder, or out of focus; wearing muted green/grey cotton saree with blouse.
[object Object], 85mm anamorphic. Last frame of the shot: her profile turned away, eyes down, her mother's hand still on her shoulder.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Light: [object Object]. Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- her mother is seen only as a hand, shoulder or the edge of a saree; her face stays out of frame
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- guests only as soft dark silhouettes and bokeh, no readable faces
- steady temporal consistency, no flicker

**Risk:** medium (hand on shoulder); her mother faceless
