# 07B — The last verse

| | |
|---|---|
| Time in song | 1:57.0–2:04.0 (7.0 s) |
| Generate | 10 s clip, trim to 7.0 s in the edit (or two clips, see risk) |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | interlude2 — black with a single amber flame |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the words go out of focus; we never read them; the stop is in his body. Function: shift. Motif: the song being finished; amber flame on one side of his face. Sound: piano phrase, faint scratch of the pencil, strings swell.

## Workflow
**Keyframe ready:** `images/07B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/07B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 38mm anamorphic. A macro view shows an oil-lit pencil tip poised over a handwritten song sheet with illegible, out-of-focus marks on a piano music stand, beside a dark electric desk lamp and amber flame.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Flame light shivering on the sheet; the dead desk lamp at the edge of the light.
Light: [object Object].
Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 120 words
```text
By the oil lamp (the electric desk lamp beside it dark) he writes the last verse on the song sheet on the old upright piano's music stand; then he sets the pencil down and presses his palm against his mouth. The pencil hesitates over the sheet, then writes; palm over mouth, eyes closed, a slow breath out through the fingers. Flame light shivering on the sheet; the dead desk lamp at the edge of the light. Camera: rack focus from the pencil tip to the flame, then hold on him, 38mm anamorphic. Ends on eyes closed, hand over his mouth, the song sheet and piano keys blurred below. Black with a single amber flame, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 38mm anamorphic. Last frame of the shot: eyes closed, hand over his mouth, the song sheet and piano keys blurred below.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Light: [object Object]. Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (handwriting); keep it out of focus and unreadable (generate as two clips — pencil tip, then face)
