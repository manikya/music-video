# 05B — She laughs

| | |
|---|---|
| Time in song | 1:29.0–1:34.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 16:9 |
| Shot type | two-character (used to pick the model in Stage 4) |
| Characters | M, F — attach characters/M.md, characters/F_fantasy.md identity |
| Section / grade | fantasy — honey gold, cream, halation, soft flare |
| Promo moment | no |
| Lyrics | මා හමුවූවා නම් බිරිඳක් වී ජීවන ගමනේ (F: Had I met you as a wife on life's journey) |

**Why this shot:** we lean into the happiness. Function: shift. Motif: the ivory saree (only in the fantasy). Sound: female line continues.

## Workflow
**Keyframe ready:** `images/05B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/05B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
[object Object], 40mm. Across a veranda table, a woman sits with fingers near her mouth and an open laughing expression, while a man remains softly blurred opposite her against a misty valley.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Sunlit mist in the valley, dust motes in the sun.
Light: [object Object].
Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 62 words
```text
Seated together on the veranda, she laughs at something he said, pushing the cup closer to him; misty valley behind. She covers her laugh with her fingers, eyes creased. Sunlit mist in the valley, dust motes in the sun. Camera: slow push-in, 40mm. Ends on her laughing, him blurred in the foreground. Honey gold, cream, halation, soft flare, 16:9, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist; no ring on his hand.
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing soft gold/cream saree with a red border; small gold stud earrings (no ring, no wedding band).
[object Object], 40mm. Last frame of the shot: her laughing, him blurred in the foreground.
Setting: rustic wooden veranda over a misty valley, modest ceramic cups, brass tray. Light: [object Object]. Look: honey gold, cream, halation, soft flare; full-frame 16:9 composition, warm halation; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- no ring on him
- steady temporal consistency, no flicker

**Risk:** medium (two people at a table)
