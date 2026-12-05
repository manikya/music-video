# 04C — The pass

| | |
|---|---|
| Time in song | 1:10.0–1:15.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | two-character (used to pick the model in Stage 4) |
| Characters | M, F — attach characters/M.md, characters/F.md identity |
| Section / grade | interlude1 — mist green, wet earth, muted tea-leaf gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the camera travels with him through the moment they pass. Function: power. Motif: near-miss (they never touch in reality); avoidance that only people with a past would do. Sound: flute holds a long note.

## Workflow
**Keyframe ready:** `images/04C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/04C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 55mm anamorphic. On the narrow muddy tea path the man walks in from the left, eyes fixed ahead, while the woman approaches from the right a few steps away, saree end over her head, both in grey-green fog.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. The path is too narrow; she has to step into the wet bushes to make room.
Light: [object Object].
Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 142 words
```text
She sees him first, a few steps away; she draws her saree end across her cheek and steps off the path into the wet tea bushes to let him pass; he keeps his eyes fixed ahead much too hard; at the moment they draw level both slow by the same half-step, then force themselves on; they pass without speaking — strangers would not avoid each other this carefully, or hesitate together. His hand flexes open then closes at his side; her fingers pull the saree end tighter across her face. The path is too narrow; she has to step into the wet bushes to make room. Camera: lateral dolly left to right, alongside him, 55mm anamorphic. Ends on their backs to each other, a gap of fog between them. Mist green, wet earth, muted tea-leaf gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 55mm anamorphic. Last frame of the shot: their backs to each other, a gap of fog between them.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Light: [object Object]. Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- the two of them never touch; distinct body separation between them
- steady temporal consistency, no flicker

**Risk:** medium (two people interacting); keep a 30 cm gap, no contact
