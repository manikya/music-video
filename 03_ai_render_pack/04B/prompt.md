# 04B — She walks the other way

| | |
|---|---|
| Time in song | 1:05.0–1:10.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | interlude1 — mist green, wet earth, muted tea-leaf gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** mirror of 04A; same frame, opposite direction. Function: establish. Motif: mist. Sound: flute melody continues.

## Workflow
**Keyframe ready:** `images/04B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/04B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 85mm anamorphic. A wide mirrored path view shows a woman mid-step beneath a saree end over her head, one hand lifting the hem clear of muddy ground.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Wet tea leaves brushing her saree.
Light: [object Object].
Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 61 words
```text
She walks the same footpath screen right to left, the other way, saree end over her head against the damp. She lifts the saree hem off the mud. Wet tea leaves brushing her saree. Camera: static, 85mm anamorphic. Ends on she is half the frame height, fog behind. Mist green, wet earth, muted tea-leaf gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 85mm anamorphic. Last frame of the shot: she is half the frame height, fog behind.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Light: [object Object]. Look: mist green, wet earth, muted tea-leaf gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low
