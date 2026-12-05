# 02A2 — The song and the ring

| | |
|---|---|
| Time in song | 0:30.0–0:34.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | hook — cool moonlight vs warm tungsten, amber is longing |
| Promo moment | yes — keep the key action in a centre 9:16 crop |
| Lyrics | තහනම් පෙමකට බැඳුණු සුපෙම් යුවතී (M: Bound to a forbidden love, dear maiden) |

**Why this shot:** the hands are the action. Function: detail. Motif: the song (can't be sung to her); the ring (obstacle); the silver watch (returns in the fantasy, 05D). Sound: vocal line ends, a single piano note.

## Workflow
**Keyframe ready:** `images/02A2_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/02A2_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 85mm anamorphic. A handwritten song sheet with unreadable marks sits on the music stand of an old upright piano beneath a man's ringed hand and pencil, his silver watch and the black window edge visible within a pool of amber light.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Lamp light pooling on the piano's dark wood; the dark window and the sea just past the piano edge.
Light: [object Object].
Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 122 words
```text
On the music stand of the old upright piano lies a handwritten song sheet; he pencils a line, his ring hand stops the pencil, then his hand comes to rest on the keys. The pencil moves across a few marks and stops; his thumb turns the gold wedding band once; his hand drops to the keys; a silver watch on his wrist. Lamp light pooling on the piano's dark wood; the dark window and the sea just past the piano edge. Camera: static, 85mm anamorphic. Ends on his ringed hand resting on the piano keys beneath the song sheet, ring and watch in the same pool of light. Cool moonlight vs warm tungsten, amber is longing, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 85mm anamorphic. Last frame of the shot: his ringed hand resting on the piano keys beneath the song sheet, ring and watch in the same pool of light.
Setting: teak desk, brass pahana oil lamp, an old upright piano against the wall with a handwritten song sheet (unreadable) on the music stand, pencil, bookshelf in darkness. Light: [object Object]. Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (hands); keep both hands simple, handwriting unreadable and soft
