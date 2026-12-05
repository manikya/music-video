# 08B — His wife

| | |
|---|---|
| Time in song | 2:24.0–2:28.0 (4.0 s) |
| Generate | 5 s clip, trim to 4.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | M, W — attach characters/M.md identity |
| Section / grade | verse2 — warm lantern bokeh trapped in cool teal evening |
| Promo moment | no |
| Lyrics | රහසින් බැඳුනා නම් කවුරුවත් ජීවන ගමනේ (F: If someone binds themselves in secret on life's journey) |

**Why this shot:** the drift finds him at the edge of the party, then his wife arrives, laughing, and leads him in. Function: power. Motif: the spouse's warm arm in his (his side of the obstacle, mirroring her mother's hand in 02B1 and 08D). Sound: female line continues.

## Workflow
**Keyframe ready:** `images/08B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/08B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HIS WIFE: his wife, early 30s, warm and loving; her face is shown. Kind eyes, an easy smile, dark hair in a bun; a loving partner in a happy marriage, never cold or distant; wearing elegant teal/blue silk saree with blouse.
, 50mm anamorphic. At the party's edge, a laughing woman in a lavender dress with her hair in a bun links her arm through a man's and whispers to him while both laugh.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Warm lanterns, clay-tile roofs, guests moving between; his wife's arm through his.
Light: [object Object].
Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 112 words
```text
She links her arm through his and whispers a joke; they both laugh; she leads him toward the guests and he goes happily, and over her shoulder he sees her (F) across the crowd. His glass set aside, he laughs at her whisper; as she turns he glances over her shoulder and his laugh fades by a fraction. Warm lanterns, clay-tile roofs, guests moving between; his wife's arm through his. Camera: slow drift right, 50mm anamorphic. Ends on his wife leading him by the arm toward soft guests, his gaze lifting over her shoulder toward the far crowd. Warm lantern bokeh trapped in cool teal evening, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HIM: 30-year-old Sri Lankan man, warm brown skin, oval face, short neatly styled black hair, light even beard stubble, dark brown deep-set eyes; wearing cream cotton shirt and dark trousers; silver round-face wristwatch on left wrist, plain gold wedding band on left ring finger.
HIS WIFE: his wife, early 30s, warm and loving; her face is shown. Kind eyes, an easy smile, dark hair in a bun; a loving partner in a happy marriage, never cold or distant; wearing elegant teal/blue silk saree with blouse.
, 50mm anamorphic. Last frame of the shot: his wife leading him by the arm toward soft guests, his gaze lifting over her shoulder toward the far crowd.
Setting: open courtyard of a family home at an evening gathering. Hanging lanterns, fairy lights, clay-tile roofs. Light: [object Object]. Look: warm lantern bokeh trapped in cool teal evening; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- his wife is warm and loving, face shown: early 30s, kind eyes, hair in a bun; the same face in every frame
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- guests only as soft dark silhouettes and bokeh, no readable faces
- steady temporal consistency, no flicker

**Risk:** medium (crowd + two faces); wife's face shown, same face as 02A1 and 06B; guests as dark silhouettes
