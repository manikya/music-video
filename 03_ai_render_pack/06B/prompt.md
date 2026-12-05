# 06B — Another's embrace

| | |
|---|---|
| Time in song | 1:48.0–1:52.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M, W — attach characters/M.md identity |
| Section / grade | verse1_end — cold desaturated blue-black |
| Promo moment | no |
| Lyrics | මා හද අන් තුරුලේ (M: My heart is in another's embrace) |

**Why this shot:** mirror of 06A; same move, same light. Function: pressure. Motif: the mirror of her empty bed; his bed is full, and still he lies awake. Sound: male vocal "මා හද අන් තුරුලේ".

## Workflow
**Keyframe ready:** `images/06B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/06B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HIS WIFE: his wife, early 30s, warm and loving; her face is shown. Kind eyes, an easy smile, dark hair in a bun; a loving partner in a happy marriage, never cold or distant; wearing lavender cotton dress.
, 55mm anamorphic. From high above, a woman sleeps curled into a man's chest under moonlit sheet stripes, his arm around her, her peaceful face visible against his shirt.
Setting: his bedroom. Same moonlight, his wife asleep curled into his chest, his arm around her. Same cold moonlight; her slow breathing against his chest.
Light: [object Object].
Look: cold desaturated blue-black; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 106 words
```text
She sleeps curled into his chest, his arm around her; he kisses her forehead and lies awake, content and troubled at once, his eyes drifting to the moonlit window; no one turns away. His lips press to her forehead, then his eyes open and drift to the moonlit window; a warm face with a troubled brow. Same cold moonlight; her slow breathing against his chest. Camera: slow backward dolly-out, matching 06A, 55mm anamorphic. Ends on him awake with his wife asleep in his arm, his eyes on the moonlit window, a stripe of moonlight across the sheet. Cold desaturated blue-black, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HIS WIFE: his wife, early 30s, warm and loving; her face is shown. Kind eyes, an easy smile, dark hair in a bun; a loving partner in a happy marriage, never cold or distant; wearing lavender cotton dress.
, 55mm anamorphic. Last frame of the shot: him awake with his wife asleep in his arm, his eyes on the moonlit window, a stripe of moonlight across the sheet.
Setting: his bedroom. Same moonlight, his wife asleep curled into his chest, his arm around her. Light: [object Object]. Look: cold desaturated blue-black; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- his wife is warm and loving, face shown: early 30s, kind eyes, hair in a bun; the same face in every frame
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (two faces, intimate pose; her face is shown, same face as in 02A1 and 08B); high three-quarter angle, no reflections
