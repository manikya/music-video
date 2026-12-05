# 02B1 — The polite smile

| | |
|---|---|
| Time in song | 0:34.0–0:36.5 (2.5 s) |
| Generate | 5 s clip, trim to 2.5 s in the edit |
| Output ratio | 21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height) |
| Shot type | figure-in-place (used to pick the model in Stage 4) |
| Characters | F, P — attach characters/F.md identity |
| Section / grade | hook — cool moonlight vs warm tungsten, amber is longing |
| Promo moment | no |
| Lyrics | අප අපම රවටනා... (F: We deceive ourselves…) |

**Why this shot:** the hand entering is the event; the camera holds. Function: power. Motif: doorway frame (frames within frames). Sound: female vocal begins.

## Workflow
**Keyframe ready:** `images/02B1_key.png` (Codex image generation). Use it as the start frame, or remake it with the prompt below.

1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and `ref_first.png` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and `ref_last.png`.
3. **Image-to-video** from the keyframe, using the motion prompt; `previz.mp4` shows the timing and the camera move.
4. Save results as `04_ai_renders/02B1_v01.mp4`, `_v02`…

**Reference roles:** `ref_first.png` / `ref_last.png` (three.js previz frame (Stage 2)) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
HER MOTHER: her mother. Never show her face. Only a hand and shoulder, or out of focus; wearing muted green/grey cotton saree with blouse.
[object Object], 50mm anamorphic. In a warm doorway, a young woman faces the guests with a composed smile while an unidentified older woman's sleeve and hand rest lightly around her forearm.
Setting: her family home. Timber shutters, cane chairs, warm hallway, guests. Guests passing in warm bokeh behind her.
Light: [object Object].
Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Motion prompt (image-to-video) · 84 words
```text
She stands in a warm doorway smiling at guests who have come about a marriage proposal; an older woman's hand (her mother's) enters frame and lightly takes her forearm. The smile holds a beat too long; her forearm stiffens under her mother's hand. Guests passing in warm bokeh behind her. Camera: static handheld breath, 50mm anamorphic. Ends on her smile and her mother's hand on her arm in one frame. Cool moonlight vs warm tungsten, amber is longing, anamorphic 2.39:1 look, subtle film grain.
```

## End-frame prompt (image, optional)
```text
HER: 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes; wearing deep maroon silk saree with a gold border, fitted short-sleeved blouse; small gold stud earrings (no ring, no wedding band).
HER MOTHER: her mother. Never show her face. Only a hand and shoulder, or out of focus; wearing muted green/grey cotton saree with blouse.
[object Object], 50mm anamorphic. Last frame of the shot: her smile and her mother's hand on her arm in one frame.
Setting: her family home. Timber shutters, cane chairs, warm hallway, guests. Light: [object Object]. Look: cool moonlight vs warm tungsten, amber is longing; 2.39:1 anamorphic widescreen look, letterboxed composition; 35mm film still, shallow depth of field, subtle film grain, restrained South Asian drama, photorealistic, natural skin texture.
```

## Constraints (append where the model takes them; phrased positively)
- her mother is seen only as a hand, shoulder or the edge of a saree; her face stays out of frame
- anatomically correct hands with five fingers, natural proportions
- natural skin texture, the same face as the character reference in every frame
- steady temporal consistency, no flicker

**Risk:** medium (two hands); her mother stays out of frame except the hand
