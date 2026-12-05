# 11E — Title

| | |
|---|---|
| Time in song | 3:40.0–3:48.0 (8.0 s) |
| Generate | 10 s clip, trim to 8.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | environment (used to pick the model in Stage 4) |
| Characters | none  |
| Section / grade | outro — pale peach, silver wet sand, fading gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** end. Function: exit. Motif: -. Sound: chord decays to silence.

## Workflow
1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/11E_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
, . A completely black frame holds no visible objects, lettering, or light, preserving the final chord's empty visual space.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. -.
Light: [object Object].
Look: pale peach, silver wet sand, fading gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 45 words
```text
The smooth sand fades to black; the title තහනම් පෙමකට බැඳුණු appears and fades (credits TODO — names from the user). -. -. Camera: fade to black, title, . Ends on black. Pale peach, silver wet sand, fading gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
, . Last frame of the shot: black.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Light: [object Object]. Look: pale peach, silver wet sand, fading gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- steady temporal consistency, no flicker

**Risk:** low
