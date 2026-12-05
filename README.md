# තහනම් පෙමකට බැඳුණු — Forbidden Love · Music Video

Song length 3:48 (227.98 s) · 2.39:1 anamorphic · 24 fps · Sinhala lyrics

How we make the video, one stage at a time. Each stage reads the shot list in `project/shots.yaml` and adds something to it, so a change to a shot is made in one place.

| # | Stage | Output | Status |
|---|---|---|---|
| 0 | **Ingest**: copy song, lyrics, storyboard PDF | `00_source/` | ✅ done |
| 1 | **Text storyboard + animatic**: one card per shot, cut to the song with subtitles | `01_text_storyboard/animatic.mp4`, `storyboard.html` | ✅ done (v4, 45 shots) |
| 2 | **three.js stick-figure previz**: whole song in the browser, synced, recorded to video | `02_previz_threejs/previz.mp4` | ✅ done |
| 2b | **Blender hero shots**: better reference frames for the shots that need them | `02b_previz_blender/` | ✅ done (14 shots, 28 frames) |
| 3 | **AI render pack**: prompts + first/last reference frames per shot, character sheets | `03_ai_render_pack/<shot>/` | ✅ done |
| 4 | **AI generation**: Higgsfield / OpenArt (decided later) | `04_ai_renders/<shot>_v01.mp4` | — |
| 5 | **Final edit**: newest clip per shot (previz fallback) + song + subtitles | `05_edit/final_v##.mp4` | ✅ tool ready (`node tools/05_conform.mjs`) |
| 6 | **Viral promo cut-downs**: 9:16 teasers for Reels / Shorts / TikTok | `06_promo/teaser_16x9_v01.mp4`, `06_promo/teaser_9x16_v01.mp4` | ✅ teaser v01 (32 s, both formats) |
| 8b | **Frame animatic**: ~63 photoreal frames (3 s hero / 5 s other) cut to the song, to validate the final look | `project/film_frames/`, `08_hyperframes/frames-film/`, `05_edit/frames_film_v01.mp4` | see stage 8b |
| 8 | **HyperFrames story film**: 12 photoreal stills, Ken Burns, 2.39:1 letterbox, Sinhala + English subtitles, song | `08_hyperframes/forbidden-love/`, `05_edit/hyperframes_story_v01.mp4` | ✅ rendered (v01) |

## Folders
```
00_source/            original song (forbidden-love.mp3), sinhala-lyrics.srt, storyboard PDF — never edit
project/              shots.yaml (shot list), style.yaml (characters, palette, prompt suffix)
01_text_storyboard/   cards, animatic, storyboard.html; drop AI concept stills in concept_images/<shot>.png
02_previz_threejs/    three.js previz app
02b_previz_blender/   Blender hero-shot .blend files + renders
03_ai_render_pack/    per-shot prompt sheets + reference frames
04_ai_renders/        generated clips, named <shot>_v01.mp4, <shot>_v02.mp4 …
05_edit/              assembled videos
06_promo/             vertical teasers
tools/                scripts for each stage
.claude/skills/       Claude Code skills used by this project (see SOURCES.md)
```

## Tools
- Python: `.venv/bin/python` (PyYAML, Pillow)
- ffmpeg / ffprobe (Homebrew)
- Blender 5.2: `/Applications/Blender.app/Contents/MacOS/Blender`
- Node 22 (three.js app)
- Codex CLI: `/opt/homebrew/bin/codex` (the `codex` shell alias points to a missing app binary)

## Stage notes
### 0 · Ingest
Song copied from the WhatsApp `.mpeg` (it is an MP3, 44.1 kHz stereo, 227.98 s) to `00_source/audio/forbidden-love.mp3`. Originals stay in Downloads.

### 1 · Storyboard v4 + animatic

Each version's changes are listed at the top of `project/shots.yaml`; earlier versions are kept in `project/reviews/*_v2_backup.yaml` and `*_v3_backup.yaml`. v4 is the cut/add pass (Claude + Codex review in `project/reviews/codex_v3_cut_review.md`): 45 shots, none under 2.5 s, no lip-sync (pure narrative).

**TODO (user):** song credits (singers, lyricist, composer, director) for the opening and the end title 11E.
- The story lives in `project/shots.yaml` (47 shots) and `project/style.yaml` (characters, rules, colour script, lyric meanings). Reviews and decisions: `project/reviews/README.md`.
- **Shared online:** https://alumo.capricon.lk/storyboard/ (unlisted, `noindex`). Redeploy with `tools/01_deploy.sh`, which rebuilds the cards and uploads the page, the animatic and the cards. The nginx backup is `/root/alumo.capricon.lk.conf.bak-20261201-085453-storyboard`.
- Rebuild after any edit: `node tools/01_storyboard.mjs` (about 25 s). Writes the cards, `animatic.mp4`, `storyboard.html` and `project/storyboard_v<version>.md` (now v4).
- Review: open `01_text_storyboard/storyboard.html`. It plays the animatic and highlights each shot as it plays; click a card to jump there.
- Drop an AI concept still at `01_text_storyboard/concept_images/<shot id>.png` and rebuild; it replaces that shot's stick-figure diagram.
- Cards are drawn by headless Chrome because this Homebrew ffmpeg has no subtitle/text filters and Pillow can't shape Sinhala.

### 2 · three.js stick-figure previz
- **Blocking** (where the camera and figures are, lens overrides, poses, props, fx) lives in `project/previz.yaml`, one entry per shot. Story fields stay in `shots.yaml`.
- **Open it interactively:** `cd 02_previz_threejs && npm run dev`, then open http://localhost:5177. Space = play/pause, ←/→ = previous/next shot, `,` `.` = step one frame, `I` = show/hide the **shot description panel** (left side: action, camera, micro-action, pressure, motif, light + grade swatches, sound, end frame, risk, lyrics and the next shot; never recorded). The Previz panel can jump to any shot, slow playback down, or switch to a **free camera** you can orbit. "set START/END from view" captures the camera, and **copy shot YAML** puts the updated block on the clipboard to paste into `project/previz.yaml`.
- After editing YAML, run `node tools/02_export_previz.mjs` (the dev page picks it up on reload). The recorder exports automatically.
- **Stills + contact sheet:** `node tools/02_record.mjs --stills` (about 15 s) writes `02_previz_threejs/frames/<id>_first|mid|last.png` (clean, no overlay) and `frames/contact_sheet.png`. These first/last frames become the AI reference frames in Stage 3. `--only 04C,04D` limits it to some shots.
- **Full video:** `node tools/02_record.mjs` writes `02_previz_threejs/previz.mp4` (1920×1080, 24 fps, song + lyrics). `--from 59 --to 85` records a range.
- Sets are built from `02_previz_threejs/SETS_SPEC.md`. The 8 locations were written by Codex, then fixed by hand: doorway opening, desk/table heights, beach slope, cliff height, footprints, prop scale.
- Lens maths: 2.39:1 shots use a 2× anamorphic Super 35 sensor height (18.6 mm), 16:9 fantasy shots spherical Super 35 (14 mm).
- **Shared online:** https://alumo.capricon.lk/previz/ (unlisted, `noindex`; same nginx pattern as `/stall/`).
  - Redeploy after any change with `tools/02_deploy.sh`, which rebuilds and uploads to `/opt/capricon/previz/`.
  - Add `?dev=1` to the URL to show the camera/YAML dev panel, which is hidden by default.
  - The nginx config backup is on the server at `/root/alumo.capricon.lk.conf.bak-20261201-084700-previz`.
- Previz-only cheats, marked in the YAML: `fx.fill` (soft on-camera fill light for dark shots) and `scale` on tiny far figures in 10C.

### 2b · Blender hero frames
- **Run:** `node tools/02b_blender.mjs` (about 2 min for 14 shots). `--only 04C,10D` for some shots; `--no-export` re-renders the saved scenes after you change the Blender look.
- **Which shots:** `project/hero_shots.yaml` (turning points, faces in hard light, AI-risky inserts). Edit the list freely.
- **How it works:** the previz app exports each hero shot's first and last frame as glTF (`02b_previz_blender/scenes/`), so the blocking is exactly the previz. `tools/02b_blender/render_hero.py` then relights it in Blender EEVEE:
  - the sky and ambient light rebuilt from the shot's lighting preset
  - a soft sun or moon
  - fog as a volume box within 60 m of the camera
  - depth of field on the look-at point
  - ray-traced shadows
  - ACES 1.3 tone mapping
  - lamps and lanterns kept from the set
- **Output:**
  - `02b_previz_blender/renders/<id>_first|last.png` (2.39:1 at 1920×804, the fantasy at 1920×1080) and `renders/contact_sheet.png`
  - `blend/<id>_<tag>.blend`: open in Blender to refine by hand, then render again
  - `compare/<id>.png`: previz (left) next to Blender (right)
- **Look tuning:** the constants at the top of `render_hero.py` (`LIGHT_SCALE`, `SUN_SCALE`, `AMBIENT_SCALE`, `FOG_SCALE`, `SKY_SATURATION`, `EXPOSURE_OFFSET`).
- **Stage 3 references:** Stage 3 uses these renders as the reference frames for hero shots, and the three.js frames for everything else.

### 3 · AI render pack
- **Run:** `node tools/03_render_pack.mjs` (about 40 s; `--only 04C`). Everything is generated from `project/shots.yaml` + `style.yaml`, so edit the YAML and re-run. Never hand-edit the pack.
- **Review:** open `03_ai_render_pack/index.html`. It shows every shot with its reference frames, the previz clip and the prompts, with copy buttons.
- **Per shot** (`03_ai_render_pack/<id>/`):
  - `prompt.md`, containing:
    - the keyframe (image) prompt, built from `start_frame`
    - the motion (image-to-video) prompt, which describes only what moves
    - an optional end-frame prompt
    - positive-phrased constraints
    - generation length, output ratio and shot type
  - `ref_first.png` / `ref_last.png`: composition references. These are the Blender renders for hero shots, three.js frames otherwise. They define only the framing, never the look.
  - `previz.mp4`: the shot's clean previz clip, cut from `02_previz_threejs/previz_clean.mp4` (record it with `node tools/02_record.mjs --clean`).
- **Characters:**
  - `characters/M.md`, `F.md` and `F_fantasy.md`: identity blocks plus character-sheet and expression-set prompts. Make these first in Stage 4 (on Higgsfield, train a Soul ID).
  - `characters/spouses.md`: spouses are text-only and never get a face reference.
- `shots.csv`: one row per shot for batch generation.
- **Prompt rules** (from the film-director and higgsfield skills):
  - subject and action first
  - the identity block repeated in every prompt
  - one camera move, with the lens stated
  - pressure, micro-action and motif in every shot
  - a named final frame
  - for image-to-video, describe only the motion
  - 2.39:1 is a look, not an output ratio

### 4 · AI generation: free test first
- `03_ai_render_pack/FREE_TEST.md` covers 3 shots (10F face, 02A2 hands, 10C aerial) with free daily credits (Google Flow / Dreamina). It gives short prompts and the steps.
- Save every clip as `04_ai_renders/<shot>_v01.mp4` (`_v02`… for retakes; the newest wins).
- Cost estimate for the full video: see the Stage 4 notes in the chat. It is roughly $120 with Kling 3.0 only, $190–250 with mixed models, $500+ premium.

### 5 · Conform / final edit
- **Run:** `node tools/05_conform.mjs` writes `05_edit/final_v##.mp4` (the next free number) and `final_v##.txt` (which shots are AI, which are previz). It takes about 30 s.
- **What it does:**
  - For each shot it takes the newest AI clip, else the clean previz clip.
  - It scales and crops AI clips to the shot's frame (the 2.39:1 band, or 16:9 for the fantasy), trims them to the shot length, and holds the last frame if a clip is short.
  - Cuts land on exact 24 fps frames, so the picture stays in sync with the song.
  - The Sinhala lyrics go in as a soft subtitle track.
- **Clip offsets:** `04_ai_renders/offsets.yaml` (e.g. `04C: 1.2`) skips the start of a clip.
- **Key-frame cut:** `node tools/05_conform.mjs --stills --out keyframes_cut` uses each shot's key frame (slow push-in) wherever there is no AI clip yet, giving the whole video as AI stills cut to the song.
- The key frames are also copied into `01_text_storyboard/concept_images/`, so the Stage 1 animatic and cards show them.

### 3b · Character sheets + key frames (Codex image generation, no extra spend)
- **Character sheets:** `node tools/03_codex_images.mjs sheets` writes `M_sheet`, `F_sheet` and `F_fantasy_sheet`.
- **Key frames:** `node tools/03_codex_images.mjs frames 02A2,04C` (about 1–3 min each, 3 in parallel).
  - Each key frame attaches the character sheets as identity references and the shot's `ref_first.png` as the layout reference.
  - The prompt is the shot's keyframe prompt.
- **Retakes:** `--force --note "direction"`, e.g. 04C was retaken with "they must not look at each other". The first take is kept as `04C_key_take1.png`.
- **Output:** `03_ai_render_pack/images/` (plus `contact_sheet.png`). The render pack page and prompt sheets show them automatically after `node tools/03_render_pack.mjs`.
- Codex uses the ChatGPT login (`codex login status`); the prompt goes in on stdin because `-i` takes several files.

### 8 · HyperFrames story film
- **Generate:** `node tools/08_hyperframes.mjs` writes `08_hyperframes/forbidden-love/index.html` from `project/story_shots/picks.json` (shot times), the `PICKS` list in the tool (per-shot crop anchor and zoom origin), `02_previz_threejs/public/data.json` (lyrics, cross-checked against `00_source/lyrics/sinhala-lyrics.srt`) and the stills in `assets/shots/`. Edit the tool, not the HTML.
- **Look:** 1 s dissolves landing on each pick, slow Ken Burns push-in, 2.39:1 letterbox, cream Sinhala + English subtitles in the lower bar, title card over the first shot, 3 s fade to black.
- **Check / look:** run from `08_hyperframes/forbidden-love/`: `npx hyperframes lint`, `npx hyperframes check`, `npx hyperframes snapshot --at 2,36,99,215 -o ../review`.
- **Render:** `npx hyperframes render --quality draft --start 0 --end 40 -o ../review/draft_0-40.mp4` (slice), then `npx hyperframes render --quality looks --fps 24 -o ../../05_edit/hyperframes_story_v01.mp4`.
- Sinhala uses `Sinhala Sangam MN` (copied to `assets/fonts/`); the CDN GSAP needs network when rendering.

#### Teaser (32 s, 16:9 + 9:16)
- **Project:** `08_hyperframes/teaser/` (assets copied from `forbidden-love/` plus `assets/logo/logo_gold.png` and a luminance-alpha copy for the glint mask). `node tools/08_teaser.mjs` writes `index.html` (16:9, 2.39 letterbox) and `compositions/vertical.html` (9:16, own face-focus pan per shot, captions inside the platform safe zone). Edit the tool, not the HTML.
- **Cut:** song 24.0 s to 56.0 s (title lyric lands at 2 s, fade in 0.5 s, fade out 2.5 s): 01A, 03C, 04C, 05C2, 05C3, 06B, 08C, 09A, 10D, then the gold-logo end card (ends before the family dinner / footprints, so the ending stays secret).
- **Render** (from `08_hyperframes/teaser/`): `npx hyperframes render --quality looks --fps 24 -o ../../06_promo/teaser_16x9_v01.mp4` and `npx hyperframes render --composition compositions/vertical.html --quality looks --fps 24 -o ../../06_promo/teaser_9x16_v01.mp4`. The vertical file is not mounted from `index.html`, so `check`/`snapshot` only see the 16:9 one; to check the vertical, copy it to a scratch project as `index.html` (fix `../assets/` to `assets/`).

### 8b · Frame animatic (photoreal frames for the whole song)
- **Plan:** `node tools/03_codex_images.mjs plan` writes `project/frames_plan.json` (per shot: max(1, round(duration / 3 s for hero or 5 s for other)) frames, capped at 3, each with song time, previz layout still, characters + looks and a scene text from `shots.csv`). The 12 existing story stills are reused (`reuse:` path).
- **Generate:** `node tools/03_codex_images.mjs film --jobs 3` (about 145 s per image) writes `project/film_frames/<name>.png`. Identity comes from the lifelike sheets, layout from the previz still, the story rules are appended as a CONSTRAINTS line, and frames 2 and 3 of a shot also attach the shot's previous frame as a continuity reference. Redo some with `--only 04B_1,07B_2 --force --note "..."`.
- **Cut:** `node tools/08_frames_film.mjs` converts the frames to 2400 px JPEGs and writes `08_hyperframes/frames-film/index.html` (Ken Burns, dissolves, Sinhala + English lyrics, opening title, gold logo + title on the 11E plate). Per-frame vertical crop anchors: `project/film_frames/anchors.json` (`{"04B_1": 0.2}`; a shot id sets all its frames).
- **Check and render** (from `08_hyperframes/frames-film/`): `npx hyperframes lint`, `npx hyperframes check`, `npx hyperframes snapshot --at 2,36,99,215`, then `npx hyperframes render --quality looks --fps 24 -o ../../05_edit/frames_film_v01.mp4`. Contact sheet: `project/film_frames/contact_sheet.jpg`.
