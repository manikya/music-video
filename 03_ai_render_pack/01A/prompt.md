# 01A — Cold open — the last chord

| | |
|---|---|
| Time in song | 0:00.0–0:05.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | environment-physics (used to pick the model in Stage 4) |
| Characters | none  |
| Section / grade | intro — indigo and teal, one small amber practical |
| Promo moment | yes — keep the key action in a centre 9:16 crop |
| Lyrics | instrumental |

**Why this shot:** one unexplained image asks the question the film answers at 2:45. Function: hook. Motif: the song (flash-forward to 10A). Sound: wind, the last piano chord ringing out, then the first piano notes of the song land on the cut.

## Workflow
**Keyframe ready:** `images/01A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/01A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
[object Object], 50mm anamorphic. His fingers rest on the keys of an old upright piano on a cliff edge against violet pre-dawn sky, a handwritten song sheet with unreadable marks on the music stand, rose light at the horizon.
Setting: an old upright piano on the rocky cliff edge above the cove at violet dawn, a handwritten song sheet (unreadable) on the music stand, wind. Wind gusting up from below, lifting the corner of the song sheet and pulling at his shirt cuff.
Light: [object Object].
Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 131 words
```text
His fingers lift off the last chord on the keys of an old upright piano standing on the cliff edge at violet dawn, a handwritten song sheet on the music stand; the camera tilts up to his face, eyes closed; hard cut to black water. The last chord keeps ringing for an instant after his fingers leave the keys; the sheet corner flutters. Wind gusting up from below, lifting the corner of the song sheet and pulling at his shirt cuff. Camera: static, then a slow tilt up from his hands on the keys to his face, 50mm anamorphic. Ends on his face, eyes closed, above the piano against violet sky, the song sheet at the frame edge. Indigo and teal, one small amber practical, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
[object Object], 50mm anamorphic. Last frame of the shot: his face, eyes closed, above the piano against violet sky, the song sheet at the frame edge.
Setting: an old upright piano on the rocky cliff edge above the cove at violet dawn, a handwritten song sheet (unreadable) on the music stand, wind. Light: [object Object]. Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- steady temporal consistency, no flicker

**Risk:** low-medium (one man, one piano, one sheet; simple chord shape, handwriting unreadable)
