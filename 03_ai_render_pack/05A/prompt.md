# 05A — The life they never had

| | |
|---|---|
| Time in song | 1:24.0–1:29.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 16:9 |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F_fantasy.md identity |
| Section / grade | fantasy — honey gold, cream, halation, soft flare |
| Promo moment | no |
| Lyrics | මා හමුවූවා නම් බිරිඳක් වී ජීවන ගමනේ (F: Had I met you as a wife on life's journey) |

**Why this shot:** the handheld warmth is new; it tells us this world is different. Function: shift. Motif: steam (water, warm this time). Sound: female vocal "මා හමුවූවා නම් බිරිඳක් වී...".

## Workflow
**Keyframe ready:** `images/05A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/05A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
, 40mm. A ceramic tea cup sits centered on a sunlit wooden table, steam rising around a woman's hand resting beside the cup in warm golden flare.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Golden morning sun and rising steam.
Light: [object Object].
Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 62 words
```text
Out of the white, the fog resolves into steam rising from a ceramic cup of tea her hand sets down on a wooden table. Her fingers slide the cup across the wood toward someone. Golden morning sun and rising steam. Camera: gentle handheld sway, 40mm. Ends on cup centred, steam lit gold. Honey gold, cream, halation, soft flare, 16:9, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
, 40mm. Last frame of the shot: cup centred, steam lit gold.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Light: [object Object]. Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- no ring on him
- steady temporal consistency, no flicker

**Risk:** low (no pouring)
