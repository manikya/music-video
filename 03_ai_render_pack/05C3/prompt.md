# 05C3 — Playing for her

| | |
|---|---|
| Time in song | 1:38.5–1:41.0 (2.5 s) |
| Generate | 5 s clip, trim to 2.5 s in the edit |
| Output ratio | 16:9 |
| Shot type | two-character (used to pick the model in Stage 4) |
| Characters | F, M — attach characters/F_fantasy.md, characters/M.md identity |
| Section / grade | fantasy — honey gold, cream, halation, soft flare |
| Promo moment | no |
| Lyrics | මිහිරි මෙවන් මතක පෙළක් නෑ හද සන්තානේ (M: There'd be no such sweet memories in my heart) |

**Why this shot:** he finally plays the song to her, in the only world where he can. Function: reaction. Motif: the song finally played to her; the piano (his object) in the dream. Sound: male vocal "මිහිරි මෙවන් මතක පෙළක්...", the piano plays the melody.

## Workflow
1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/05C3_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
, 35mm. On a sunlit veranda over a misty valley a man and a woman in a soft gold saree sit side by side at an old upright piano, his hands on the keys, her head against his shoulder, no ring on his hand.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Warm sun across the keys, mist in the valley behind the railing.
Light: [object Object].
Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 88 words
```text
On the veranda an old upright piano; she sits beside him on the bench as he plays, then rests her head on his shoulder and closes her eyes. His fingers keep playing as her head settles on his shoulder; he smiles without looking away from the keys. Warm sun across the keys, mist in the valley behind the railing. Camera: slow push-in, gentle handheld, 35mm. Ends on her head on his shoulder, his hands still playing, golden light. Honey gold, cream, halation, soft flare, 16:9, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
, 35mm. Last frame of the shot: her head on his shoulder, his hands still playing, golden light.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Light: [object Object]. Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- no ring on him
- steady temporal consistency, no flicker

**Risk:** medium (two people, piano hands); keep fingers simple, sheet unreadable
