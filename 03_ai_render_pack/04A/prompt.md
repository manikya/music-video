# 04A — He walks into the fog

| | |
|---|---|
| Time in song | 0:59.5–1:05.0 (5.5 s) |
| Generate | 10 s clip, trim to 5.5 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | interlude1 — mist green, wet earth, muted tea-leaf gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** he walks into a still frame. Function: establish. Motif: mist (water). Sound: flute melody.

## Workflow
**Keyframe ready:** `images/04A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/04A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 85mm anamorphic. A wide foggy estate path contains a man mid-step with hands in his pockets and head lowered, waist-high wet tea bushes dissolving into grey-green mist.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Fog so thick the far bushes dissolve.
Light: [object Object].
Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 63 words
```text
In thick morning fog he walks screen left to right along a narrow estate footpath between waist-high tea bushes. Hands in pockets, eyes on the muddy path. Fog so thick the far bushes dissolve. Camera: static, 85mm anamorphic. Ends on he is half the frame height, path curving behind him. Mist green, wet earth, muted tea-leaf gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 85mm anamorphic. Last frame of the shot: he is half the frame height, path curving behind him.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Light: [object Object]. Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
