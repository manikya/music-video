# 02A1 — Rain on his glass

| | |
|---|---|
| Time in song | 0:26.0–0:30.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | hook — cool moonlight vs warm tungsten, amber is longing |
| Promo moment | no |
| Lyrics | තහනම් පෙමකට බැඳුණු සුපෙම් යුවතී (M: Bound to a forbidden love, dear maiden) |

**Why this shot:** the push lands as he finally exhales. Function: pressure. Motif: rain on glass, his reflection over the dark sea. Sound: male vocal begins.

## Workflow
**Keyframe ready:** `images/02A1_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/02A1_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 50mm anamorphic. Through rain-streaked glass, a seated man is held in medium close-up at an old upright piano between amber lamplight and blue moonlight, his hands on the keys, facing the dark sea.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Tungsten lamp warming his right cheek, cold moonlight on the left; rain running down the glass.
Light: [object Object].
Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 108 words
```text
He sits at his old upright piano in front of the rain-streaked window and plays a quiet phrase, then lifts his hands from the keys and slowly exhales, looking toward the dark sea; he is alone. His fingers rest on the last key, the phrase fades, a long exhale through the nose, eyes drop a fraction. Tungsten lamp warming his right cheek, cold moonlight on the left; rain running down the glass. Camera: slow dolly push-in, 50mm anamorphic. Ends on his hands resting on the keys, his face half amber, half blue, eyes lowered. Cool moonlight vs warm tungsten, amber is longing, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 50mm anamorphic. Last frame of the shot: his hands resting on the keys, his face half amber, half blue, eyes lowered.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Light: [object Object]. Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- rain carries the emotion; dry eyes with rain on the face, no tear drops
- steady temporal consistency, no flicker

**Risk:** low (one man at a piano; keep the hands simple)
