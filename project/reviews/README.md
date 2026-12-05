# Storyboard v1 reviews — merged summary

Two independent reviews of `project/storyboard_v1.md`:
- `director_review.md` — Claude, using the film-director-video skill (dramaturgy rules, three-detail check)
- `codex_review.md` — Codex CLI, given only the storyboard and a neutral brief

## Both reviews agree
1. **"Forbidden" is never shown.** It's only in the lyrics. Make the obstacle visible, quietly: a spouse's hand or shoulder (never a face), a wedding ring, a modest wedding photo. Set it up in 2B; it pays off in Scene 8.
2. **The letter needs a payoff.** It should recur (2A → 7 → 10/11) and end with a decision.
3. **Long single takes must be split.** Scenes 1, 3, 4, 7 and 10 (20–34 s each) become sub-shots of 5–8 s. Total about 42–55 shots, with anchor shots held 4–7 s.
4. **Scene 5 must read as fantasy**: the life they never had, not a flashback. Warmer palette, softer camera, match cut in and a snap back to cold reality.
5. **Scene 6:** cut to **him** on the male line at 01:48 ("my heart is in another's embrace").
6. **Scene 8 is the reveal/climax:** eye contact across her visible commitment, and guests crossing between them.
7. **Colour as story:** cold present, warm fantasy, restrained dawn. Not one teal-and-orange grade everywhere.
8. **Near-miss grammar:** they never touch in reality. Near-pass, near-touch and opposing eyelines recur in Scenes 4, 5 and 8.
9. **Avoid these AI risks:** readable Sinhala handwriting, liquid tea pours, exact tears (use rain), sharp crowds, long aerials with recognisable faces, tide-erasing-footprints physics.
10. **Viral moments:** the Scene 4 near-pass/look-back, Scene 8 eye contact, Scene 10 dawn separation; also the fantasy → empty bed snap (01:39–01:48).

## Where they differ (recommendation in bold)
| Topic | Claude | Codex | Recommendation |
|---|---|---|---|
| Scene 4 look-back | simultaneous, slow-mo | staggered: he turns, she senses it later; shot as two singles | **Codex's.** More human, and much safer for AI (two singles cut together) |
| Wedding signifier | poruwa wedding photo in 2B hallway | ring / quiet photo / spouse's hand; poruwa risks over-explaining | **Codex's.** Ring + spouse's hand + a small, plain photo |
| Scene 11 outro | two parallel footprint trails erased by one wave | 5-shot coda: she walks away, he releases or keeps the letter, short footprint insert, empty shore | **Combine.** Short coda ending on two parallel trails, with a brief erase insert |
| Fantasy marker | open frame to 16:9 for fantasy, snap back to 2.39:1 | warm grade + match cut (her hand on bed linen → hand placing tea) | **Both.** Aspect change + match cut |
| Tea path | cobblestone (as v1) | a narrow estate footpath feels more Sri Lankan than European cobbles | **Codex's** |
| Scene 1 intro | plant the letter on the rocks | end on a distant silhouette or lit window | decide with the letter's story (open question) |

## Story decisions (decided 2026-12-01)
- **Both are married.** Spouses are never shown with faces: a hand on her shoulder in Scene 8, a woman asleep beside him at 01:48 (Scene 6 mirror), rings. Plain photo in 2B optional.
- **The letter is his unsent confession.** He writes it at the lamp (Scene 7) and holds it unsent (2A). At dawn he lets it go into the wind and sea from the cliff (Scene 10), and she sees it fall into the surf below. Scene 1 does *not* plant it; Scene 1 ends on the lit window (his) instead.

## Storyboard v2 QA (Codex, `codex_shots_v2_review.md`) — applied 2026-12-01
- **Letter chronology fixed:** the letter already exists (written before the video begins), sits unsent in 02A2, gets *one last line* in 07B, is refolded in 07D, and is released in 10D.
- **Half-second cuts fixed:** 03C/03D, 03D→04A, 10E/10F, 10F→11A now end on the sung phrase. (10C→10D at 3:04 is a real line start in the SRT, so it stays.)
- **Screen direction locked:** tea path he goes L→R, she R→L; looks back toward each other's exit side. Dawn: cliff frame right, beach frame left.
- **Courtyard:** she is on screen from 2:20; new **08E** (2:37–2:39) gives her a reaction after the hand; 08A crowd limited to silhouettes.
- **Fantasy:** no wedding rings on either of them.
- **Missing micro-actions added** to 01A, 01B, 01D, 07A, 07E, 10C, 11B, 11C, 11D.
- **10E:** the letter's fall is planned as two plates.
- **Not adopted:** two footprint trails in 11C. He's on the cliff, not the beach, so a second trail has no source. The ending stays *her* single trail erased by the wave.
