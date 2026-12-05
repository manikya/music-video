# 01B — The coast

| | |
|---|---|
| Time in song | 0:05.0–0:11.0 (6.0 s) |
| Generate | 10 s clip, trim to 6.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | environment (used to pick the model in Stage 4) |
| Characters | none  |
| Section / grade | intro — indigo and teal, one small amber practical |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the camera approaches the place where everything happens. Function: establish. Motif: water; a single amber window on the headland, tiny in frame. Sound: flute enters.

## Workflow
**Keyframe ready:** `images/01B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/01B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
, 24mm anamorphic. An extreme-wide aerial shows black swells, a curved cove of boulders, wind-bent palms, and one tiny amber window on the upper-right headland beneath indigo sky.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Low coastal mist drifting over the water.
Light: [object Object].
Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 75 words
```text
Swells roll toward a curved cove of black boulders; palms sway on the headland. One palm frond whips across the line of the lit window. Low coastal mist drifting over the water. Camera: slow drone push-in with a 5° down-tilt toward the shoreline, 24mm anamorphic. Ends on the cove fills the frame, the lit window small on the headland at upper right. Indigo and teal, one small amber practical, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
, 24mm anamorphic. Last frame of the shot: the cove fills the frame, the lit window small on the headland at upper right.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Light: [object Object]. Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- steady temporal consistency, no flicker

**Risk:** low
