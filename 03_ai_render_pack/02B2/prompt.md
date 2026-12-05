# 02B2 — Smile fades

| | |
|---|---|
| Time in song | 0:36.5–0:39.0 (2.5 s) |
| Generate | 5 s clip, trim to 2.5 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | hook — cool moonlight vs warm tungsten, amber is longing |
| Promo moment | no |
| Lyrics | අප අපම රවටනා... (F: We deceive ourselves…) |

**Why this shot:** the camera follows her gaze dropping. Function: reaction. Motif: gold stud earring catching light. Sound: the last word රවටනා held; under it, faintly, the sea through the house (her house backs onto the beach, see 03B).

## Workflow
**Keyframe ready:** `images/02B2_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/02B2_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. A tight doorway close-up holds the woman with chin lowered and gaze down, one gold stud earring catching warm backlight beside a dark frame edge.
Setting: her family home. Timber shutters, cane chairs, warm hallway, guests. Warm light on her cheek, the doorway's dark edge cutting the frame.
Light: [object Object].
Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 71 words
```text
When her mother's hand leaves, her smile falls away and she lowers her eyes. Corners of the mouth drop, a slow swallow, gaze falls. Warm light on her cheek, the doorway's dark edge cutting the frame. Camera: micro pan right as she looks down, 85mm anamorphic. Ends on eyes down, mouth soft, half her face in shadow. Cool moonlight vs warm tungsten, amber is longing, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. Last frame of the shot: eyes down, mouth soft, half her face in shadow.
Setting: her family home. Timber shutters, cane chairs, warm hallway, guests. Light: [object Object]. Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
