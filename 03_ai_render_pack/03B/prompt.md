# 03B — She at her window

| | |
|---|---|
| Time in song | 0:45.0–0:50.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | chorus1 — moon-silver and navy, no warmth |
| Promo moment | no |
| Lyrics | නිම් හිම් නැති දුර සිතුම් සාගරේ (M: In an endless ocean of distant thoughts) |

**Why this shot:** the sea is the same one he looks at from his glass; she is up at night too. Function: establish. Motif: sea beyond the glass; frames within frames (the window). Sound: chorus line 1 repeat (male).

## Workflow
**Keyframe ready:** `images/03B_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/03B_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 35mm anamorphic. At night a young woman in a simple cotton skirt and blouse stands at an open timber shutter window of her room, seen from behind, the dark moonlit sea beyond.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Cool sea air coming in, the shutter edge trembling, moonlight on the floorboards.
Light: [object Object].
Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 98 words
```text
At night in her room she opens the timber shutters of the sea-facing window and looks out at the dark sea under the moon, one hand on the shutter. Her fingers rest on the open shutter and tighten; her hair stirs in the draught. Cool sea air coming in, the shutter edge trembling, moonlight on the floorboards. Camera: slow push-in from the room toward her back and the open shutters, 35mm anamorphic. Ends on her back and profile framed in the open window, the moonlit sea beyond. Moon-silver and navy, no warmth, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 35mm anamorphic. Last frame of the shot: her back and profile framed in the open window, the moonlit sea beyond.
Setting: her room in her family home at night. A sea-facing window with timber shutters opening on the moonlit sea, a small table with an old landline telephone (coiled cord), one lamp, bare floorboards. Light: [object Object]. Look: moon-silver and navy, no warmth; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low (single figure, simple action)
