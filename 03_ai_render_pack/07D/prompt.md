# 07D — Put away

| | |
|---|---|
| Time in song | 2:08.0–2:13.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | face-drama (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | interlude2 — black with a single amber flame |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** hands do the action. Function: detail. Motif: song + ring together again. Sound: piano phrase.

## Workflow
**Keyframe ready:** `images/07D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/07D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 40mm anamorphic. Amber lamplight isolates a man's ringed right hand on the closed lid of an old upright piano, the handwritten song sheet on the music stand above, the varnished wood sharply visible against surrounding darkness.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Flame light glinting on the ring and the piano's varnish.
Light: [object Object].
Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 82 words
```text
He lays the finished song sheet on the piano's music stand and slowly closes the lid over the keys; his wedding band catches the flame. A careful lowering of the lid, a press of the palm over it before he lets go. Flame light glinting on the ring and the piano's varnish. Camera: static, 40mm anamorphic. Ends on palm resting flat on the closed piano lid beneath the song sheet. Black with a single amber flame, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 40mm anamorphic. Last frame of the shot: palm resting flat on the closed piano lid beneath the song sheet.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Light: [object Object]. Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (hands, lid, sheet); keep simple, close and slow, handwriting unreadable
