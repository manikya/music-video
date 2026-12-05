# AI render budget: Higgsfield vs OpenArt (prices seen 2026-12-05)

## How much video we need
- 47 shots, 227.98 s on screen (`03_ai_render_pack/shots.csv`).
- Generated video: 35 clips of 5 s and 12 clips of 10 s, 295 s in total.
- Images: 47 keyframes plus 12 end frames for the 10 s shots = 59. Each is counted at 2 tries.
- Retakes: 1.5× is optimistic, 2× is realistic, 3× is for difficult shots (faces, hands, two people).

## Credits and cost (credits at plan rates: Higgsfield about $0.043, OpenArt Pro about $0.0023)
| Site / model | 1 pass (credits) | 1.5× | 2× | 3× |
|---|---|---|---|---|
| Higgsfield Kling 3.0, 1080p | 472 | 708 / $30 | 944 / $41 | 1,416 / $61 |
| Higgsfield Kling 4.0, 1080p | 1,106 | 1,659 / $71 | 2,212 / $95 | 3,319 / $143 |
| Higgsfield Veo 3.1, 1080p (6 s / 8 s clips) | 3,060 | 4,590 / $197 | 6,120 / $263 | 9,180 / $395 |
| Higgsfield Seedance 2.5, 1080p | 4,720 | 7,080 / $304 | 9,440 / $406 | 14,160 / $609 |
| OpenArt Kling 3.0, 720p silent | 7,375 | 15,782 / $37 | 19,470 / $45 | 26,845 / $63 |
| OpenArt Hailuo 2.3, 768p | 7,375 | 15,782 / $37 | 19,470 / $45 | 26,845 / $63 |
| OpenArt Kling 4.0, 720p (estimate) | 35,400 | 57,820 / $135 | 75,520 / $176 | 110,920 / $258 |
| OpenArt Veo 3.1, 1080p (6 s / 8 s clips) | 41,310 | 66,685 / $155 | 87,340 / $204 | 128,650 / $300 |
| OpenArt Seedance 2.0, 1080p | 59,000 | 93,220 / $217 | 122,720 / $286 | 181,720 / $423 |

- Higgsfield images cost 0: Nano Banana and Seedream are unlimited on Plus and above.
- OpenArt images are counted at Nano Banana Pro, 40 credits each.
- Veo makes only 4, 6 or 8 s clips. The 5 s shots use 6 s clips, and the 10 s shots use an 8 s clip that is stretched or extended.

## What you actually pay at 2× (credits expire monthly, so you buy whole plans)
| Choice | Credits needed | Plan to buy | Cost |
|---|---|---|---|
| Higgsfield Kling 3.0 | 944 | Plus monthly, 1,200 credits | $59 |
| Higgsfield mix: Kling 3.0 + Kling 4.0 for the 14 hero shots at 3× | about 1,660 | Ultra 3,000 credits (first month) | $99 |
| Higgsfield Kling 4.0 | 2,212 | Ultra 3,000 credits (first month) | $99 |
| Higgsfield Veo 3.1 | 6,120 | Ultra 6,000 credits (first month) + 500-credit pack | $201 |
| Higgsfield Seedance 2.5 | 9,440 | Ultra 9,000 credits (first month) + 500-credit pack | $285 |
| OpenArt Kling 3.0 / Hailuo (720p) | about 19,500 | Pro, 24,000 credits | $56 |
| OpenArt Kling 4.0 / Veo 3.1 | 75,000–87,000 | Wonder, 106,000 credits | $240 |
| OpenArt Seedance 2.0, 1080p | about 123,000 | Wonder + 4 × 5,000-credit add-ons | $300 |

## Rights
- Commercial use: Higgsfield Starter and up; OpenArt Plus and up.
- Free tiers on both sites add a watermark.

## Recommendation
Use Higgsfield Ultra 3,000 for $99 in the first month:
- Kling 3.0 at 1080p for the 33 ordinary shots.
- Kling 4.0, or Veo 3.1 for a few shots, for the 14 hero shots.
- Nano Banana / Seedream keyframes, which cost no credits.

Test 3 shots first: the `FREE_TEST.md` route, or a few credits on Plus.

## Caveats
- Higgsfield's per-model costs come from third-party readings of the app.
- OpenArt's per-model costs show only after you sign in.
- Both sites changed prices in Nov 2026. Check the Generate button before buying.

Sources: higgsfield.ai/pricing.md, roborhythms.com/higgsfield-ai-pricing, ai-media-studio.com/higgsfield-pricing, openart.ai/pricing, voyager.so/blog/openart-pricing, openart.ai/alternatives/openart-vs-higgsfield.
