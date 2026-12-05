# 04D — He looks back

| | |
|---|---|
| Time in song | 1:15.0–1:19.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | interlude1 — mist green, wet earth, muted tea-leaf gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the turn is the event. Function: shift. Motif: mist between them. Sound: piano enters under the flute.

## Workflow
**Keyframe ready:** `images/04D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/04D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
[object Object], 85mm anamorphic. A medium close-up catches the man paused mid-step on the foggy path, body facing away and head already angled over his right shoulder into mist.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Fog drifting between him and the path behind.
Light: [object Object].
Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 61 words
```text
He stops and slowly looks back over his right shoulder, toward frame left where she went. Stops mid-step, head turns, eyes search. Fog drifting between him and the path behind. Camera: static, 48fps slow motion, 85mm anamorphic. Ends on his face in profile looking back into the fog. Mist green, wet earth, muted tea-leaf gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
[object Object], 85mm anamorphic. Last frame of the shot: his face in profile looking back into the fog.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Light: [object Object]. Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low (single)
