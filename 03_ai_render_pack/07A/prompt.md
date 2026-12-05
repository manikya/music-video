# 07A — His light on the headland

| | |
|---|---|
| Time in song | 1:52.0–1:57.0 (5.0 s) |
| Generate | 5 s clip, trim to 5.0 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F — attach characters/F.md identity |
| Section / grade | interlude2 — black with a single amber flame |
| Promo moment | no |
| Lyrics | මා හද අන් තුරුලේ (M: My heart is in another's embrace) |

**Why this shot:** we cross to her side of the night and look where she looks. Function: shift. Motif: amber = longing; frames within frames (the doorway); the power cut makes his light the only one. Sound: strings enter over the sea.

## Workflow
**Keyframe ready:** `images/07A_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/07A_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (Blender hero render (Stage 2b)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 35mm anamorphic. From behind, a woman stands within her open back doorway, one hand on the frame, facing a dark coast and a lone tiny amber light above her shoulder.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. The dark coast, every other window black; sea wind pulling at the door curtain.
Light: [object Object].
Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 98 words
```text
The same night, the power is out along the coast; she stands in the open back door of her house above the beach and looks up at the headland, where the only light is one small flickering amber point — his oil lamp. Her hand rests on the door frame; she doesn't step out. The dark coast, every other window black; sea wind pulling at the door curtain. Camera: static, 35mm anamorphic. Ends on her dark silhouette in the doorway, the amber point above her shoulder. Black with a single amber flame, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing simple off-white cotton long skirt and blouse, or an ankle-length cotton frock with a muted print; small gold stud earrings (no ring, no wedding band).
, 35mm anamorphic. Last frame of the shot: her dark silhouette in the doorway, the amber point above her shoulder.
Setting: rocky southern Sri Lankan coast near Mirissa/Tangalle. Black boulders, palms, wet dark sand, humid haze. Light: [object Object]. Look: black with a single amber flame; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- the handwriting on the song sheet is never readable: it is soft scribble, out of focus
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** low (silhouette; tiny practical light)
