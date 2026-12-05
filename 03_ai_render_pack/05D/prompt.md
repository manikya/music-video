# 05D — The only touch

| | |
|---|---|
| Time in song | 1:41.0–1:43.0 (2.0 s) |
| Generate | 5 s clip, trim to 2.0 s in the edit |
| Output ratio | 16:9 |
| Shot type | two-character (used to pick the model in Stage 4) |
| Characters | F, M — attach characters/F_fantasy.md, characters/M.md identity |
| Section / grade | fantasy — honey gold, cream, halation, soft flare |
| Promo moment | no |
| Lyrics | මිහිරි මෙවන් මතක පෙළක් නෑ හද සන්තානේ (M: There'd be no such sweet memories in my heart) |

**Why this shot:** the flare ends the dream. Function: impact. Motif: the watch (time they don't have). Sound: line ends; under the swell a clock starts ticking and night curtains breathe (pre-lap of 06A), then a breath of silence.

## Workflow
**Keyframe ready:** `images/05D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/05D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
, 60mm. In a sunlit insert, a woman's hand rests across a man's bare wrist and silver watch on the wooden table, their fingers still beneath golden flare.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Sunlight swelling until it washes out the frame.
Light: [object Object].
Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 71 words
```text
Her hand rests on his bare wrist over the silver watch (no ring on his hand in this world); they stay like that; sunlight floods the lens. Her thumb moves once across the back of his bare hand. Sunlight swelling until it washes out the frame. Camera: static; the light flares to white at the end, 60mm. Ends on white flare. Honey gold, cream, halation, soft flare, 16:9, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
, 60mm. Last frame of the shot: white flare.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Light: [object Object]. Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- no ring on him
- steady temporal consistency, no flicker

**Risk:** medium (two hands); keep it simple, one hand on one wrist
