# 01D — The lit window

| | |
|---|---|
| Time in song | 0:17.0–0:26.0 (9.0 s) |
| Generate | 10 s clip, trim to 9.0 s in the edit (or two clips, see risk) |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M — attach characters/M.md identity |
| Section / grade | intro — indigo and teal, one small amber practical |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the rain arrives and the camera moves toward the person behind the only light. Function: pressure. Motif: amber = longing; rain on his glass (recurring). Sound: rain rising under the piano, then rain on glass as the piano resolves into the first vocal.

## Workflow
**Keyframe ready:** `images/01D_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/01D_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 50mm anamorphic. A wide blue-night exterior frames the old headland house, palms and first rain visible around one warm amber window containing a blurred seated male silhouette.
Setting: old Sri Lankan walauwa-style house on the headland. Teak window frames, clay-tile roof. Rain starting, wind in the palms beside the house, drops sliding down the cold glass.
Light: [object Object].
Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 109 words
```text
An old walauwa house on the headland, one window lit warm amber; the first raindrops streak past; we push in until rain runs down the pane and a blurred man sits at a desk behind it, still. A shadow crosses the amber window and stops; behind the glass his silhouette exhales, shoulders drop. Rain starting, wind in the palms beside the house, drops sliding down the cold glass. Camera: slow push-in from the house on the headland to the rain-streaked window, 50mm anamorphic. Ends on the glass fills the frame, his shape soft behind the drops. Indigo and teal, one small amber practical, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
, 50mm anamorphic. Last frame of the shot: the glass fills the frame, his shape soft behind the drops.
Setting: old Sri Lankan walauwa-style house on the headland. Teak window frames, clay-tile roof. Light: [object Object]. Look: indigo and teal, one small amber practical; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- rain carries the emotion; dry eyes with rain on the face, no tear drops
- steady temporal consistency, no flicker

**Risk:** low (generate as two clips — exterior window, then glass push)
