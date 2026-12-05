# 11C — Footprints

| | |
|---|---|
| Time in song | 3:30.0–3:40.0 (10.0 s) |
| Generate | 10 s clip, trim to 10.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | environment-physics (used to pick the model in Stage 4) |
| Characters | none  |
| Section / grade | outro — pale peach, silver wet sand, fading gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** nothing moves except the water. Function: aftermath. Motif: water erases (final image). Sound: last piano phrases.

## Workflow
**Keyframe ready:** `images/11C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/11C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
, 35mm anamorphic. A high-angle view shows one clear trail of bare footprints ending at mirror-wet sand beside a thin translucent wave, under peach and pale-gold dawn.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Translucent foam over mirror-wet sand.
Light: [object Object].
Look: pale peach, silver wet sand, fading gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 78 words
```text
A single trail of her bare footprints leads to the water's edge; one gentle wave slides up and smooths them away; we hold on the smooth wet sand — this is the last image. The raised sand edge of one footprint collapses just before the foam smooths it. Translucent foam over mirror-wet sand. Camera: locked off, 35mm anamorphic. Ends on smooth wet sand, no footprints. Pale peach, silver wet sand, fading gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
, 35mm anamorphic. Last frame of the shot: smooth wet sand, no footprints.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Light: [object Object]. Look: pale peach, silver wet sand, fading gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- steady temporal consistency, no flicker

**Risk:** medium (water physics); generate as a still with gentle wave motion
