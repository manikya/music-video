# 03A — Ocean of thoughts

| | |
|---|---|
| Time in song | 0:39.0–0:45.0 (6.0 s) |
| Generate | 10 s clip, trim to 6.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | chorus1 — moon-silver and navy, no warmth |
| Promo moment | no |
| Lyrics | නිම් හිම් නැති දුර සිතුම් සාගරේ (M: In an endless ocean of distant thoughts) |

**Why this shot:** his thoughts go out to the sea, so the focus does too. Function: shift. Motif: reflection over water; rain on his glass ending; moonlight arriving (it carries us to her). Sound: chorus line 1 (male).

## Workflow
**Keyframe ready:** `images/03A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/03A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 50mm anamorphic. A man's faint reflection stands close to the rain-marked window, suspended over a dark moonlit sea with amber lamp glow behind his shoulder.
Setting: old Sri Lankan walauwa-style house on the headland. Teak window frames, clay-tile roof. The last rain streaks across his reflected face, then stop.
Light: [object Object].
Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 86 words
```text
His reflection floats on the dark window over the sea; the shower passes, the last drops slide off the glass and the moon breaks through the clouds onto the water. A slow blink, he leans his forehead closer to the glass. The last rain streaks across his reflected face, then stop. Camera: slow rack focus from his reflection to the sea beyond, 50mm anamorphic. Ends on the sea sharp, his reflection a ghost over it. Moon-silver and navy, no warmth, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 50mm anamorphic. Last frame of the shot: the sea sharp, his reflection a ghost over it.
Setting: old Sri Lankan walauwa-style house on the headland. Teak window frames, clay-tile roof. Light: [object Object]. Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- natural skin texture, the same face as the character reference in every frame
- rain carries the emotion; dry eyes with rain on the face, no tear drops
- steady temporal consistency, no flicker

**Risk:** low
