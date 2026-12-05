# Free test: 3 shots, no money spent

The goal is to see how the AI version will generally look before paying for credits. You make 1 character still, 3 keyframes and 3 clips with free daily credits, then put the clips into the full song next to the previz.

## Where (free daily credits; limits change, so check on the day)
- **Google Flow**: https://labs.google/flow. Log in with any Google account. It has free daily credits, enough for a few Veo 3.1 Lite clips a day. It makes images too (Nano Banana), so you can do everything in one place. **Start here.**
- **Dreamina (CapCut)**: https://dreamina.capcut.com. Free daily credits, Seedance video models. Use it as the backup.
- **Kling, Hailuo, PixVerse**: some free credits, but the clips are watermarked and the daily refill is unreliable.

Always choose **16:9** output. Keep heads and hands in the middle of the frame: the edit crops 16:9 to the 2.39:1 widescreen band. Choose the shortest clip length.

## Step 1: her face (about 2 min)
Make one image with this prompt and save it as `04_ai_renders/_F_face.png`. Every keyframe below uses it as the face reference, so she stays the same person.
```text
Portrait photo of a 22-year-old Sri Lankan woman, warm brown skin, heart-shaped face, long wavy black hair loosely tied at the nape, dark expressive eyes, small gold stud earrings. Deep maroon handloom cotton saree with matching blouse. Head and shoulders, three-quarter view, soft window light, plain dark background, natural skin texture, photorealistic, 85mm lens.
```

## Step 2: three keyframes + clips
For each shot:
1. **Keyframe image:** use the prompt below. Attach `<shot>/ref_first.png` as the composition/layout reference, and her face image where noted.
2. **Animate it:** use the image-to-video mode ("Frames to Video" in Flow) with the motion prompt.
3. **Save the clip** as `04_ai_renders/<shot>_v01.mp4`, for example `04_ai_renders/10F_v01.mp4`.

### 10F: she hears it and turns away (3:14.5, 5 s)
Tests her face, emotion and dawn light.

**Keyframe** (attach her face + `10F/ref_first.png`):
```text
The same woman from the reference photo, medium close-up at the waterline on a rocky Sri Lankan beach at dawn, standing in shallow foam, her eyes closed, her hands lowered at her sides. Rose-gold first sunlight on her face, violet-blue sky, wet dark sand, humid haze. Widescreen anamorphic film look, shallow depth of field, subtle film grain, photorealistic.
```
**Motion:**
```text
Foam washes around her ankles. Eyes closed, she hums softly, lips barely moving, her chin lifting a little toward the light. Then she opens her eyes, turns slowly away from the camera and starts to walk off along the waterline. Static camera. Ends on her calm face turning into golden light.
```

### 02A2: the song notebook and the ring (0:30, 4 s)
Tests hands, a small object and lamp light.

**Keyframe** (attach `02A2/ref_first.png`):
```text
Close insert shot on a dark teak desk at night: a man's hand with a plain gold wedding band and a silver round-face wristwatch holds a pencil above an open dark leather notebook with worn corners. Warm amber desk-lamp light pools on the wood, everything else black; the edge of a dark window at the top of frame. The handwritten lyrics on the page are soft and out of focus, no readable text. Anamorphic film look, shallow depth of field, photorealistic, natural skin.
```
**Motion:**
```text
His hand writes one slow line in the notebook, then the pencil stops. His thumb turns the wedding ring once. Static camera. Ends on the pencil resting on the page, ring and watch in the lamp light.
```

### 10C: same dawn, apart (2:58, 6 s)
Tests landscape, scale and camera movement.

**Keyframe** (attach `10C/ref_first.png`):
```text
Extreme wide aerial view of a curved rocky cove on the southern Sri Lankan coast at dawn: a tiny man in a charcoal shirt stands on the grassy headland cliff edge at frame right, a tiny woman in a maroon saree walks on the curve of wet beach at frame left, the cove of white surf lines between them. Violet sky opening to rose-gold at the horizon, mist lifting off the cliff. Anamorphic film look, photorealistic.
```
**Motion:**
```text
Slow drone rise with a gentle pan right. Surf lines roll into the cove; one gust lifts her saree and his shirt at the same moment; neither figure moves. Ends on the two tiny figures at opposite ends of the cove.
```

## Step 3: see it in the music video
Tell me when the clips are in `04_ai_renders/`. I run `node tools/05_conform.mjs`, which builds `05_edit/final_v01.mp4`: the full song, with your AI clips in their places and the previz everywhere else.

## Expect
- **Free-tier output:** about 720p, some tools add a watermark, and only a few tries a day.
- **The keyframes matter most:** a good one gives a good clip, so remake the keyframe before re-trying the clip.
- **If it doesn't fit:** if a clip is good but starts late, tell me the offset. `04_ai_renders/offsets.yaml` can skip into it.
