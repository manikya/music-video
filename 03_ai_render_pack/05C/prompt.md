# 05C — His unguarded smile

| | |
|---|---|
| Time in song | 1:34.0–1:36.0 (2.0 s) |
| Generate | 5 s clip, trim to 2.0 s in the edit |
| Output ratio | 16:9 |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | fantasy — honey gold, cream, halation, soft flare |
| Promo moment | no |
| Lyrics | මිහිරි මෙවන් මතක පෙළක් නෑ හද සන්තානේ (M: There'd be no such sweet memories in my heart) |

**Why this shot:** the camera rests on him as he relaxes. Function: reaction. Motif: the silver watch on his wrist, resting on the table. Sound: male vocal "මිහිරි මෙවන් මතක පෙළක්...".

## Workflow
**Keyframe ready:** `images/05C_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/05C_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
[object Object], 28mm. A seated man in golden close-up faces the woman across the table, his silver watch resting beside the steaming cup and his shoulders held easy.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Warm sun on his face, steam between them.
Light: [object Object].
Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 48 words
```text
He watches her and smiles, all the tension gone from his face. Shoulders drop, eyes soften, a slow smile. Warm sun on his face, steam between them. Camera: gentle handheld, 28mm. Ends on his smile in golden light. Honey gold, cream, halation, soft flare, 16:9, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
[object Object], 28mm. Last frame of the shot: his smile in golden light.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Light: [object Object]. Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- no ring on him
- steady temporal consistency, no flicker

**Risk:** low
