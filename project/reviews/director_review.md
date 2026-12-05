# Director review of storyboard v1 (Claude, using the film-director-video skill)

Method: the skill's scene formula (desire + obstacle + geometry + gaze + rhythm), the three-detail rule (environmental pressure + physical micro-action + motif per shot), the three-jobs rule, and AI clip limits (5–10 s per generation).

## Verdict
v1 is a strong **mood board**: good palette, well-chosen locations, lenses that suit each emotion. As a **story** it has three gaps:
1. **The obstacle is never shown.** We never learn *why* the love is forbidden. "Forbidden" is only in the lyrics. Without a visible obstacle, the scenes read as two sad people rather than two people who can't be together.
2. **The anchor object has no payoff.** The unopened letter appears in 2A and 7, then disappears.
3. **Long single shots.** Scenes 1 (26 s), 3 (20 s), 4 (25 s), 7 (25 s) and 10 (34 s) are one shot each. AI clips run 5–10 s, and a slow ballad still needs a cut every 3–8 s.

## Five anchors (proposed)
- **Emotion:** longing held back. They never touch in reality, only in the fantasy.
- **Visual motif:** **water between them.** Rain on his glass, sea at her feet, mist on the tea path, drizzle on his face, tide over the footprints. Second motif: **frames within frames** (window mullions, doorframes, bed posts, lantern strings) that split them into separate panels.
- **Anchor object:** **the letter.** He writes it (Scene 7), never sends it (2A), and gives it to the sea at dawn (Scene 10). She finds it washed up, or the tide takes it (Scene 11).
- **Break:** Scene 8. The obstacle becomes visible: **another man's hand settles on her shoulder** at the moment their eyes lock.
- **Final image:** **two separate trails of footprints**, running parallel and never meeting, until one wave erases both.

## Making "forbidden" readable (most important fix)
The lyrics suggest **both** are bound elsewhere: she has "a lonely bed today", he has "my heart in another's embrace". Show it with small, quiet signs, not melodrama:
- **Scene 2B:** she's in a doorway at *her* home with guests. A **framed poruwa wedding photo** of her and a man we never see clearly hangs on the hallway wall, out of focus.
- **Scene 6:** add the matching cut for the male line at 01:48: **[MALE] lies awake beside a sleeping woman** (back to camera, never a face), staring at the ceiling in the same blue moonlight. Her bed is empty; his isn't. The two halves mirror each other.
- **Scene 8:** a hand (husband, faceless) rests on her shoulder → she looks away. That's the Break.
- Wedding ring: [MALE] turns a **ring** on his finger in 2A alongside the letter. The ring is the obstacle in close-up.

## Colour script (how the palette evolves)
| Section | Palette | Rule |
|---|---|---|
| Intro / Hook (0:00–0:39) | indigo + teal, one small amber practical | amber = the other person / longing |
| Chorus 1 (0:39–0:59) | moon-silver, navy | no warmth at all; she's alone with the sea |
| Interlude 1 (0:59–1:24) | mist green, muted gold | the only time they share real space |
| Verse 1 fantasy (1:24–1:43) | **full warm gold, halation; open the frame to 16:9** | fantasy gets its own look *and* aspect ratio, so it's never mistaken for reality |
| Verse 1 reality (1:43–1:52) | cold desaturated blue; snap back to 2.39:1 | the aspect ratio closes like a door |
| Interlude 2 (1:52–2:17) | black + single flame | memory and decision |
| Verse 2 (2:17–2:45) | warm lantern bokeh vs cold drizzle | the crowd is warm, he is cold |
| Final chorus (2:45–3:19) | violet → rose-gold dawn | acceptance |
| Outro (3:19–3:48) | pastel peach / pale gold → black | release |

## Scene-by-scene
| # | Keep / change | Notes |
|---|---|---|
| 1 Intro 26 s | **split into 4** | 0:00–0:07 black water close macro (spray, sound of waves) · 0:07–0:14 drone over rocks · 0:14–0:20 **a folded letter pinned under a stone on the rocks, flapping** (plants the object) · 0:20–0:26 push in on the horizon glow as the guitar phrase ends. The current 26 s of drone will lose viewers before the first lyric. |
| 2A/2B Hook | keep; tighten | Cut 2A/2B on each half-line rather than in two blocks. Add the ring turn (2A) and wedding photo (2B). Hands holding paper are an AI risk: keep the letter large and simple, hands partly out of frame. |
| 3 Chorus 1, 20 s | **split into 3–4; intercut him** | M sings "endless ocean of thoughts" → show **him** at the window for line 1 (0:39–0:45), **her** on the shore for the repeat (0:45–0:50), then her lines on the shore with the orbit (0:50–0:59). Ends on her face in profile against the horizon. |
| 4 Crossing, 25 s | **split into 4–5; this is the hero moment** | approach (wide, both walking in fog) · pass (two-shot, no eye contact, his shoulder nearly brushes hers) · **look-back in slow motion on the flute phrase** · separate frames of each walking away · fog swallows them. Best clip for promos. |
| 5 Fantasy | keep; mark as fantasy | 16:9 + gold halation; small **touch** (her hand on his wrist, over the watch) — the only touch in the film. Pouring tea is risky for AI; use "steam rising from two cups, she laughs, pushing a cup toward him". |
| 6 Reality | **add his mirror shot** | Her shot at 1:43, his (lying awake beside a sleeping woman) at 1:48. Same dolly-out, same blue. |
| 7 Interlude 2, 25 s | **split into 4–5 inserts + one character beat** | flame macro · pen nib · **him writing, crossing a line out** · he folds the letter · lamp gutters out on the last string phrase. AI can't render Sinhala handwriting well: keep the text out of focus or composite a real handwritten page in the edit. |
| 8 Courtyard | keep; **add the Break** | OTS rack focus → their eyes lock → a man's hand lands on her shoulder → she turns away. Background crowd stays in bokeh (AI handles that well; sharp crowds fail). |
| 9 Drizzle | keep | Rain hides the tear problem. Cut on "එහෙමයි හිත් හැඬුවේ". |
| 10 Final chorus, 34 s | **split into 5–6** | M on cliff, letter in hand · F on shore below, looks up · crane reveal of both (tiny figures = easy consistency) · **he lets the letter go into the wind/sea** · she watches it fall into the surf · both turn away. |
| 11 Outro | **two trails, not one** | Two separate lines of footprints, parallel, never meeting; one wave erases both; tilt up to sunrise; fade out. |

## AI-generation risk list
- **High risk:** hands handling paper/glass/teapot, readable Sinhala text, tears in close-up, two characters interacting in one frame, sharp crowds, footprints being erased (physics).
- **Mitigations:** hands partly out of frame; text out of focus or composited; rain to carry tears; separate single-character shots wherever possible (it also serves the story — they're rarely together); crowds as bokeh only; generate footprints as a still + subtle wave motion, or composite.
- **Consistency:** build two character reference sheets first (front, ¾, profile, same wardrobe). Use Soul ID / element binding on every clip. Lock wardrobe: he always wears charcoal linen and a silver watch; she wears a maroon saree in reality and an *ivory* saree in the fantasy.

## Rhythm
Slow-burn ladder: hold 6–8 s shots in intro/interludes, 3–5 s in verses, 2–4 s in choruses. Always leave a pause before a break (Scene 8 hand, Scene 10 letter release). Cut on the vocal phrase, not on the beat — it's a ballad.

## Viral / 9:16 moments
1. **The look-back** (Scene 4) — both glance back at the same time in fog; a complete story in 4 s.
2. **The hand on her shoulder** (Scene 8) — the twist; good for a "wait for it" hook.
3. **The letter into the sea at dawn** (Scene 10) with the hook line.
Compose these three so a centre 9:16 crop still works (subjects inside the middle third).
