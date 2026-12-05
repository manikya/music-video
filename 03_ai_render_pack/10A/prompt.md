# 10A — The cliff at dawn

| | |
|---|---|
| Time in song | 2:45.0–2:53.0 (8.0 s) |
| Generate | 10 s clip, trim to 8.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | final — violet-blue opening to pale rose-gold, quiet, not happy |
| Promo moment | no |
| Lyrics | එහෙමයි හිත් හැඬුවේ (M: That is how our hearts wept) / තහනම් පෙමකට බැඳුණු සුපෙම් යුවතී (M: Bound to a forbidden love, dear maiden) |

**Why this shot:** rising reveals where he is, high above the sea; the piano is the flash-forward from 01A. Function: establish. Motif: the song leaves him; the sea below. Sound: male vocal hook "තහනම් පෙමකට බැඳුණු..."; the piano plays the song bare, once.

## Workflow
**Keyframe ready:** `images/10A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/10A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 35mm anamorphic. At the violet cliff edge, a man sits in back-profile at an old upright piano with a handwritten song sheet on the stand, the dark cove opening far below.
Setting: an old upright piano on the rocky cliff edge above the cove at violet dawn, a handwritten song sheet (unreadable) on the music stand, wind. Strong wind off the sea, violet sky.
Light: [object Object].
Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 110 words
```text
An old upright piano stands on the cliff edge before dawn; he sits at it and plays the song once through, the song sheet fluttering on the stand, wind pulling at his shirt. His fingers move on the keys and ease into the last chord; the sheet corner lifts in the wind; his eyes drift down to the beach below. Strong wind off the sea, violet sky. Camera: slow crane rise from behind him, 35mm anamorphic. Ends on him at the piano at the right third, his hands on the last chord, the cove opening below. Violet-blue opening to pale rose-gold, quiet, not happy, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 35mm anamorphic. Last frame of the shot: him at the piano at the right third, his hands on the last chord, the cove opening below.
Setting: an old upright piano on the rocky cliff edge above the cove at violet dawn, a handwritten song sheet (unreadable) on the music stand, wind. Light: [object Object]. Look: violet-blue opening to pale rose-gold, quiet, not happy; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (piano hands, sheet); keep a simple chord shape, handwriting unreadable
