# 04E — She looks back too late

| | |
|---|---|
| Time in song | 1:19.0–1:24.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | interlude1 — mist green, wet earth, muted tea-leaf gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** her turn comes after his; the fog has already closed. Function: aftermath. Motif: mist erasing him; the fog thickens to white (match cut into the steam of 05A). Sound: phrase resolves into verse 1.

## Workflow
**Keyframe ready:** `images/04E_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/04E_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. A woman walks away along the foggy path mid-step, seen in three-quarter back view with her saree end over her head, soft gold breaking through the fog over the empty path behind her.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. The empty fog where he was.
Light: [object Object].
Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 86 words
```text
Further along she slows and half turns over her left shoulder toward frame right; behind her the fog has already swallowed him. A half turn, shoulders rise, she stops herself; her eyes close for one breath as the fog whites out (the daydream starts behind her eyes). The empty fog where he was. Camera: static, 48fps slow motion, 85mm anamorphic. Ends on her profile turned back, the fog swallowing the frame to white. Mist green, wet earth, muted tea-leaf gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
[object Object], 85mm anamorphic. Last frame of the shot: her profile turned back, the fog swallowing the frame to white.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Light: [object Object]. Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low (single)
