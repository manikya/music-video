# 05C2 — Between the tea rows

| | |
|---|---|
| Time in song | 1:36.0–1:38.5 (2.5 s) |
| Generate | 5 s clip, trim to 2.5 s in the edit |
| Output ratio | 16:9 |
| Shot type | two-character (used to pick the model in Stage 4) |
| Characters | F, M — attach characters/F_fantasy.md, characters/M.md identity |
| Section / grade | fantasy — honey gold, cream, halation, soft flare |
| Promo moment | no |
| Lyrics | මිහිරි මෙවන් මතක පෙළක් නෑ හද සන්තානේ (M: There'd be no such sweet memories in my heart) |

**Why this shot:** more of the life they never had: simple joy, hand in hand. Function: reaction. Motif: water and mist become warmth; the touch that never happens in reality. Sound: male vocal "මිහිරි මෙවන් මතක පෙළක්...".

## Workflow
1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/05C2_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
, 35mm. In golden backlight a man and a woman in a soft gold saree walk hand in hand between trimmed tea rows, she half turned toward him laughing, no ring on his hand.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Low gold sun through thinning mist, tea leaves brushing their sleeves.
Light: [object Object].
Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 91 words
```text
In warm golden light they walk hand in hand between rows of tea bushes; she pulls him along by the hand, laughing, and he follows with a smile. She looks back over her shoulder laughing and tugs his hand; he lengthens his stride to match. Low gold sun through thinning mist, tea leaves brushing their sleeves. Camera: slow tracking shot backward in front of them, 35mm. Ends on the two of them walking away along the golden tea rows, hands joined. Honey gold, cream, halation, soft flare, 16:9, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
, 35mm. Last frame of the shot: the two of them walking away along the golden tea rows, hands joined.
Setting: narrow muddy estate footpath between waist-high tea bushes on a low-country estate in the hills just behind the coast (Matara side), heavy morning mist. Light: [object Object]. Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- no ring on him
- steady temporal consistency, no flicker

**Risk:** medium (two people, hands joined); keep the pace slow, one clean hand-hold
