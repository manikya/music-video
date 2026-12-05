# 11B — Family dinner

| | |
|---|---|
| Time in song | 3:25.0–3:30.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M, W, D, S — attach characters/M.md identity |
| Section / grade | outro — pale peach, silver wet sand, fading gold |
| Promo moment | no |
| Lyrics | instrumental |

**Why this shot:** the ordinary warmth stays, and she is somewhere else. Function: exit. Motif: the song stays in the piano; his other life. Sound: piano outro.

## Workflow
**Keyframe ready:** `images/11B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/11B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HIS WIFE: his wife, early 30s, warm and loving; her face is shown. Kind eyes, an easy smile, dark hair in a bun; a loving partner in a happy marriage, never cold or distant; wearing lavender cotton dress.
THEIR DAUGHTER (about 6, face shown): his daughter, about 6 years old; warm brown skin, round cheerful face, big dark eyes, black hair in a neat high ponytail; her face is shown; playful and affectionate; wearing pale-yellow cotton frock with a small coral flower print, barefoot, black hair in a neat high ponytail.
THEIR SON (about 3, face shown): his little son, about 3 years old; warm brown skin, round chubby cheeks, big dark eyes, short black hair; his face is shown; shy and sweet; wearing small pale-blue cotton shirt and dark-blue shorts, barefoot, short black hair.
, 35mm anamorphic. At a dining table under a hanging lamp, a man in a white shirt smiles as his wife in a lavender dress serves rice and curry their small daughter with two black plaits laughs while their little boy of about 3 in a pale-blue shirt sits beside his mother.
Setting: his dining room at night. A wooden table with rice and curry dishes, a hanging lamp, a doorway, warm family home. Lamplight on the dishes, steam rising.
Light: [object Object].
Look: pale peach, silver wet sand, fading gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 91 words
```text
The family dinner: rice and curry on the table, his wife serves him, his daughter laughs, the little boy sits beside his mother, he smiles. His wife spoons rice onto his plate, his daughter giggles, the little boy bangs his spoon beside his mother, he smiles at all of them. Lamplight on the dishes, steam rising. Camera: slow dolly back from the table, 35mm anamorphic. Ends on the four of them at the table, warm lamplight, him smiling. Pale peach, silver wet sand, fading gold, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing white or striped cotton sarong and a plain white short-sleeved shirt; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HIS WIFE: his wife, early 30s, warm and loving; her face is shown. Kind eyes, an easy smile, dark hair in a bun; a loving partner in a happy marriage, never cold or distant; wearing lavender cotton dress.
THEIR DAUGHTER (about 6, face shown): his daughter, about 6 years old; warm brown skin, round cheerful face, big dark eyes, black hair in a neat high ponytail; her face is shown; playful and affectionate; wearing pale-yellow cotton frock with a small coral flower print, barefoot, black hair in a neat high ponytail.
THEIR SON (about 3, face shown): his little son, about 3 years old; warm brown skin, round chubby cheeks, big dark eyes, short black hair; his face is shown; shy and sweet; wearing small pale-blue cotton shirt and dark-blue shorts, barefoot, short black hair.
, 35mm anamorphic. Last frame of the shot: the four of them at the table, warm lamplight, him smiling.
Setting: his dining room at night. A wooden table with rice and curry dishes, a hanging lamp, a doorway, warm family home. Light: [object Object]. Look: pale peach, silver wet sand, fading gold; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- his daughter is about 6, face shown: round cheerful face, black hair in a neat high ponytail, pale-yellow flower-print cotton frock; the same face in every frame
- his little son is about 3, face shown: round chubby face, short black hair, pale-blue cotton shirt and dark-blue shorts, barefoot; the same face in every frame
- his wife is warm and loving, face shown: early 30s, kind eyes, hair in a bun; the same face in every frame
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (four people at a table, serving); no liquid pours, keep the serving spoon simple
