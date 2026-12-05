# 02c characters: MPFB humans for the three.js previz

Six rigged personas (M, F, P, W, D, S) with a wardrobe of 10 outfit variants built headless in Blender 5.2.3 with MPFB (MakeHuman Plugin For Blender)
and exported as glTF binary to `02_previz_threejs/public/characters/{M,F,P,W,D,S}.glb` (+ `lineup.png` turnaround (legacy) and `wardrobe.png`).

## Rebuild

1. Install MPFB 2.0.18 from the official Blender extensions platform
   (`https://extensions.blender.org/add-ons/mpfb/`, archive `add-on-mpfb-v2.0.18.zip`,
   sha256 `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad`):
   `Blender -b --command extension install-file -r blender_org -e add-on-mpfb-v2.0.18.zip`
2. Download the asset packs (pages: `https://static.makehumancommunity.org/assets/assetpacks/<pack>.html`,
   files from `https://files.makehumancommunity.org/...`; `files2.` is the official mirror):
   - `asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip` (~267 MB)
   - `asset_packs/dress01/dress01_cc0.zip` (~44 MB)
   - `asset_packs/hair02/hair02_ccby.zip` (~68 MB)
   - `functional/faceunits01.zip` (0.2 MB, ARKit face targets)
   then: `Blender -b --python install_assets.py -- pack1.zip pack2.zip ...`
   (headless equivalent of MPFB's "install asset pack": it extracts into MPFB's user data dir,
   `~/Library/Application Support/Blender/5.2/extensions/.user/blender_org/mpfb/data`). Delete the zips afterwards.
3. `Blender -b --python build_character.py -- M` (also F, P, W). Each run writes `<ID>.glb`. Character looks live in the
   `CHARS` dict at the top of `build_character.py`. Add `--keep` to also save `_cache/<ID>.blend`.
4. `Blender -b --python verify_and_render.py` re-imports the four GLBs in a fresh scene, prints bone/triangle/shape-key
   stats and renders `lineup.png` (EEVEE, neutral light; top row front, bottom row three-quarter).

Pipeline per character: `HumanService.create_human` with macro sliders (gender, age, muscle, weight, race mix
asian .40 / caucasian .25 / african .35), height slider bisected so the body hits the target height, modelling shape keys baked
into the mesh, MakeHuman skin material (`GAMEENGINE` type), `HumanService.add_builtin_rig("game_engine")`, ARKit face
targets, eyes/brows/lashes/hair/clothes via `add_mhclo_asset` (auto-weighted to the rig), face keys interpolated to the
child meshes (`FaceService.interpolate_targets`), body vertices hidden under clothes and helper geometry deleted,
materials replaced by plain Principled materials with 1024 px (hair 1024, brows/lashes 256, eyes 512) base-colour textures
(skin/hair/cloth textures re-tinted with numpy), then `export_scene.gltf` (GLB, Y-up, skins, no animations, morph targets).

## Result

| ID | Who | Height (body, m) | Height incl. hair (m) | Triangles | Size | Look |
|----|-----|------------------|------------------------|-----------|------|------|
| M | man, 30 | 1.75 | 1.77 | 38,802 | 4.8 MB | short black hair, cream cotton shirt with sleeves cut at mid-forearm (rolled look), dark trousers, dark shoes |
| F | woman, 22 | 1.60 | 1.645 | 39,294 | 3.7 MB | long black hair, maroon long halter dress (saree stand-in) + pallu strip on the back |
| S | their son, ~3 | 0.95 | ~0.97 | 45.6k | 3.7 MB | short black hair (`short02`, CC0), pale-blue cotton shirt (generated blouse, short sleeves, hip length) + dark-blue shorts (short straight tube, `waist_z` override 0.58 because the auto waist search is tuned for adults), barefoot |
| P | her mother, ~50 | 1.56 | 1.60 | 33,017 | 3.3 MB | fuller figure, grey updo/bun, dull green long dress + pallu strip, normal face |
| W | his wife, 28 | 1.58 | 1.64 | 55,912 | 4.1 MB | black braided bun, muted lavender camisole dress, barefoot |
| D | their daughter, ~6 | 1.15 | 1.157 | 47,592 | 4.2 MB | black high ponytail (`ponytail01`, CC0), pale-yellow cotton frock with small flower print (puff-sleeve bodice + knee-length A-line skirt), barefoot |

Skin is the MakeHuman young/middle-age Asian skin texture re-tinted to warm brown (sRGB mean about M 134,88,60; F 142,96,68; P 140,94,66; W 148,102,74).

Per file: 1 skin, 53 bones (53 joints), 5-7 materials, no animations. Mesh node names: `<ID>` (body), `<ID>.low-poly` (eyes),
`<ID>.eyebrowNNN`, `<ID>.eyelashesNN`, hair, clothes, `<ID>_pallu` (F, P), `<ID>.shoes04` (M); armature node `<ID>_rig`.
Hair, brows and lashes are alpha-cut (`alphaMode MASK`), double-sided. Clothes are double-sided.

## Wardrobe (variants)

`Blender -b --python build_character.py -- <VARIANT>` (variants are defined in `VARIANTS` in build_character.py, each overrides
its persona's `CHARS` entry). `run.sh ID...` builds, `render_dbg.sh ID [camera_z]` renders a front/3-4/back close-up to
`_cache/dbg.png`, `verify_and_render.py` renders `wardrobe.png` (front row + three-quarter row, all variants; env `IDS`, `YAWS`, `CLOSE`, `LINEUP`).
Same rig (53 bones, same names), same body/face morph targets in every file. Node/material names use the variant ID as prefix
(`F_saree`, `F_saree_rig`, `F_saree_skirt` ...).

| File | Persona | Look | Cloth meshes (nodes) | Tris | Size |
|------|---------|------|----------------------|------|------|
| F_saree.glb | F | deep maroon silk saree, gold border, gold-ochre blouse, hair down | `F_saree_blouse`, `F_saree_skirt`, `F_saree_pallu` | 62k | 4.8 MB |
| F_saree_gold.glb | F | cream-gold saree, red border, red blouse, hair down | `F_saree_gold_blouse/_skirt/_pallu` | 62k | 4.9 MB |
| F_day.glb = **F.glb** | F | off-white cotton long skirt with muted floral print + cream blouse, long hair down (`long01`) | `F_day_blouse`, `F_day_skirt` | 47k | 4.4 MB |
| F_night.glb | F | loose pale cotton nightdress (short sleeves, wide mid-calf skirt, scalloped hem), long hair down | `F_night_blouse`, `F_night_skirt` | 47k | 4.2 MB |
| M.glb | M | unchanged look, sleeve ends re-cut straight | | 38.8k | 4.7 MB |
| M_home.glb | M | white short-sleeved shirt (no trousers) + blue/white check cotton sarong, barefoot | `M_home.male_casualsuit01` (shirt), `M_home_skirt` (sarong) | 39k | 4.2 MB |
| W.glb = **W_home.glb** | W | unchanged lavender camisole dress (W_home.glb is a byte copy) | | 55.9k | 4.0 MB |
| W_saree.glb | W | teal silk saree, pale-gold border, cream blouse, braided bun | `W_saree_blouse/_skirt/_pallu` | 62k | 4.9 MB |
| D.glb | D | pale-yellow knee-length frock, small coral flower print, black ponytail, barefoot | `D_blouse`, `D_skirt` | 47.6k | 4.2 MB |
| S.glb | S | pale-blue short-sleeved shirt, dark-blue shorts, short black hair, barefoot | `S_blouse`, `S_skirt` (the shorts) | 45.6k | 3.7 MB |
| P_saree.glb = **P.glb** | P | muted green cotton saree, grey border, cream blouse, grey updo | `P_saree_blouse/_skirt/_pallu` | 43.6k | 4.2 MB |

F.glb is a copy of F_day.glb and P.glb a copy of P_saree.glb (node names inside still say `F_day`, `P_saree`). The old halter dresses
and the old `F_pallu`/`P_pallu` strips are gone; `<ID>_pallu` now exists only in saree variants and is the real draped pallu (do not hide it).

### Saree construction (procedural, `build_character.py`, section 7b)

No usable free saree asset was found: the only MakeHuman community item, "Sari One" (brkurt, 2016, untextured three-piece template),
is no longer downloadable (site 404). So everything is generated from the body mesh of each persona (BVH raycast / nearest-point push-out):
1. **Blouse**: cropped tube from under the bust to the collar (scoop neckline front, square back) found by rays from the body axis (cleavage dent closed),
   plus two short sleeve tubes around the upper arms. Weights copied from the nearest body vertices.
2. **Skirt**: superellipse rings from the low waist to the ankle following the body's leg/hip bounding box, flared toward the hem; 8 pleats at the
   left-of-centre front waist (dense columns, flat-shaded folds, bunch thickness) falling to the hem. Hand-made weights: pelvis at the waist,
   thighs (soft left/right split across the centre line) in the hip zone capped at 0.8, calves up to 0.55 below the knee, so walking stretches instead of shreds.
3. **Pallu** (nivi drape): ribbon from the right-front low waist, diagonally across the chest, over the LEFT shoulder, hanging down the back to knee level (wider at the back),
   projected by parallel rays onto body + blouse + skirt with an offset (1.6 to 3.6 cm), relaxed by Laplacian smoothing. Nearest-body weights (spine/clavicle_l/pelvis).
4. **Border**: generated 512 px textures with UVs (hem border with pin-stripes + zigzag, scattered gold buttas, pallu long-edge borders and a decorated free end).
   Double-sided materials. Cotton sarees use a narrower border, no buttas, rougher material.
Sarong (M_home) and day/night skirts reuse the skirt generator (check / print / plain-with-lace textures, waist roll for the sarong); day/night tops reuse the blouse generator.

Credits: unchanged. New variants use the same hair assets (`elvs_braid_bun` is CC-BY, Elvaerwyn, now also on F_saree / F_saree_gold). All garment geometry and textures are generated, no extra assets.

### Wardrobe refinement pass (latest)
- **F hair is now down in every look** (F_saree, F_saree_gold, F_day/F.glb, F_night): MakeHuman system asset `long01` (CC0, MakeHuman community),
  tinted near-black (15,12,12): straight, centre part, combed back, face clear. Hair node is now `<ID>.long01` (was `elvs_island_princess_hair` / `elvs_braid_bun`);
  F no longer uses the CC-BY Elvaerwyn hair (W and P keep their buns). In saree variants hair vertices near the pallu back panel are lifted 1.2 cm out of the cloth so the hair lies on top.
- **Pallu**: starts tucked inside the skirt waistband roll with a horizontal start edge and gathered folds (fanning out up the chest), rounded drape over the left shoulder
  (whole ribbon slid off the neck, narrower over the shoulder, heavier relaxation, no spike), back panel closer to the body (1.9 to 2.6 cm offset, was up to 3.6 cm) and softly widening; width scales with `wscale`.
  W_saree pallu is now the same full-width pallu as the others.
- **Skirt**: folded-over waistband roll + darker crease line (`band=True`, 12 dense rows at the top), 8 deeper pleats (zone -8..46 deg, amplitude 2.2 cm, per-pleat fold shading in the texture).
- **Edges**: blouse hem/top rings built with horizontal-only push-out (no vertical jitter), lower rows ray-cast against the arm-less torso (hands no longer corrupt the hem on P); sleeve rings radially smoothed and kept exactly in their plane;
  M and M_home shirt sleeves are cut by a plane perpendicular to the arm axis and the boundary verts are snapped onto it (straight edge), instead of by face centre x.
- **M_home sarong**: waist fold-over roll plus a simple front knot (two lumps and two short tails, merged into `M_home_skirt`, pelvis-weighted).
- **F_night**: loose A-line nightdress, mid-calf (hem 0.26 above the ankle), ease up to 5 cm at hip/thigh + 16 cm flare, thigh weight 1.0 below the hip and calf weight up to 0.85 so a seated
  pose (`pose_test.py`: thighs 90 deg forward, knees 90 deg) shows no skin through the cloth; blouse/sleeves with a little ease.
- Helper scripts: `pose_test.py` (seated-pose close-ups -> `_cache/sit.png`), `verify_and_render.py` env `DIST` / `CHARDIR`, `render_dbg.sh ID [camera_z] [dist]`, build env `OUT` (alt output dir) and `HAIR` (preview another hair folder).

### Final refinement pass
- **F hair (`<ID>.long01`)**: soft U-shaped back hem (centre longest, sides about 7 cm higher), tips converge slightly, gentle outward waves (up to 1.1 cm) so it is no longer a helmet; the centre-seam slot of the asset is closed; the alpha of the lower 14% is rebuilt as staggered, tapering strand tips (no stray noise). Weights are now deliberate: head above the skull base, neck_01 in between, spine_03 (plus spine_01/02 lower down) below; no arm bones. Checked head-down and look-back with `pose_test.py` (no clipping into shoulders / pallu).
- **F_night**: flare 0.16 -> 0.085, hip ease 5 -> 3.8 cm relaxing toward the hem, soft low folds (`folds`); seated test unchanged (no skin through the cloth).
- **Sarees**: blouse verts under the pallu are pulled below the cloth after the pallu is built, a little extra offset over the bust, neck-side pallu corner bitten into a round turn (`CUT_*`). Pallu weights: arm weights are folded into spine_03, then upperarm_l (<=0.45) / clavicle_l (<=0.30) are blended in only over the left shoulder, so arm raises no longer drag the back panel.
- **Saree shoulder skin poke-through**: after the pallu is built, body verts (torso above the waist, no arms) that lie under the interior of the pallu (22 mm margin from its edges) and blouse verts under it (30 mm margin, no sleeves) are deleted (`hide_body_under_pallu`; env `NOHIDE=1` skips it for comparison). Checked with `pose_test.py` lookback / armraise: no skin through the cloth, no hole.
- **F_night seated**: skirt spec `front=0.3`: thigh/calf weights fade with the y position, so the back follows the pelvis and only the front panel (and 30% of the sides) follows the legs; seated now gives a lap drape instead of a balloon.
- **M_home sarong knot**: two crossed twisted rolls (spiral folds) plus a folded tail, mapped on the sarong check texture, pelvis weights.
- **Sleeve ends**: blouses get a stepped, darker hem band with a stitch line and a rolled-in lip; M / M_home shirts get a split loop 1.2 cm from the edge, band pushed out 3.5 mm and a lip ring.
- `pose_test.py`: POSE=rest|sit|headdown|lookback|lookback_r|armraise|reach|bend, env VIEWS, Z, D, TX, EL, ONLY, AMT, SIDE; output `_cache/<ID>_<POSE>.png`.

### Known weaknesses of the wardrobe
- Pallu and skirts are still skinned meshes, not a cloth sim. Moderate arm raises are fine; at 85 deg abduction or a full forward reach the pallu edge folds a little near the armpit and a sliver of blouse can show through its back panel.
- A tiny cream blouse speck can still show at the back-shoulder top of the pallu (W_saree, back view).
- Blouse has no back opening/darts; F_day/F_night blouse neckline has a V-notch at the front centre. Shirt sleeve cut on M has a small ragged notch; hem bands on shirts are geometry only (no stitch texture).
- Hair tips are fine but still a texture-cut, not strands; the F hair is a shell (no secondary motion).
- Eyes do not blink (unchanged), W/F/P share similar faces.

### D (the child)
`Blender -b --python build_character.py -- D` (entry `D` in `CHARS`). Age macro 6 y (`age_macro` now maps 1..11 y to 0..0.1875; adults unchanged),
height macro bisected to 1.15 m, gender 0, weight .35, skin `young_asian_female` re-tinted (150,104,76) (there is no child skin in MPFB: skin texture is the adult one, MakeHuman child proportions come from the age macro).
Eyebrows `eyebrow002` drawn in a flat colour (`alpha_asset` mode `flat`, avoids pale texel fringes), lashes `eyelashes01`. Frock = the procedural blouse + skirt generators (print texture, knee hem `hem=0.30` above the ankle,
blouse `neck=0` shallow square neckline, `hem=-0.03` / skirt `top=0.05` so no midriff gap), cloth nodes `D_blouse`, `D_skirt`. Hair `ponytail01` (MakeHuman system asset): face clear, no fringe
(`bob01`/`bob02`/`braid01`/`short03` all have a side fringe covering one eye, rejected). Same rig (53 bones), same 10 ARKit keys (on `D`, `D.eyebrow002`, `D.eyelashes01`, `D.ponytail01`).
Env `DIST` (camera distance) works again in `verify_and_render.py`: `IDS=D CLOSE=1.05 DIST=1.1 YAWS=0,50 LINEUP=_face.png` gives a face close-up.
Weak: the ponytail is a skinned shell on head/neck bones (no secondary motion); eyes are the adult low-poly eye mesh (slightly serious look, thin brows); child proportions come only from the age macro (head about 1/6.5 of height, hands about 11 cm wrist to fingertip);
the neckline is a straight off-shoulder cut (shoulder bare in front); skin texture is adult-detailed.

## Rest pose

**A-pose**: arms about 41 degrees away from straight down, legs slightly apart, palms facing in/down, feet flat.
Character faces +Z in the glTF (Y-up) and stands with feet at y = 0. (MPFB `game_engine` rig.)

## Rig bones (`game_engine`, 53, parent -> child order as exported)

`Root`, `pelvis`, `spine_01`, `spine_02`, `spine_03`, `neck_01`, `head`,
`clavicle_l`, `upperarm_l`, `lowerarm_l`, `hand_l`, `thumb_01_l`..`thumb_03_l`, `index_01_l`..`index_03_l`,
`middle_01_l`..`middle_03_l`, `ring_01_l`..`ring_03_l`, `pinky_01_l`..`pinky_03_l`, the same `_r` for the right arm,
`thigh_l`, `calf_l`, `foot_l`, `ball_l`, `thigh_r`, `calf_r`, `foot_r`, `ball_r`.
No face/jaw/eye bones; facial animation is by morph targets.

## Face shape keys (morph targets, ARKit names, from faceunits01)

`browDownLeft`, `browDownRight`, `browInnerUp`, `eyeBlinkLeft`, `eyeBlinkRight`, `jawOpen`, `mouthFrownLeft`,
`mouthFrownRight`, `mouthSmileLeft`, `mouthSmileRight`.
Smile = `mouthSmileLeft` + `mouthSmileRight`; eyes closed = `eyeBlinkLeft` + `eyeBlinkRight`;
sad = `mouthFrownLeft/Right` (+ `browInnerUp`). The keys exist on the body mesh and are copied to the brows/lashes/hair
meshes where they move (the eyes mesh has none; eyeballs do not follow blinks). In three.js, set
`morphTargetInfluences[morphTargetDictionary[name]]` on every mesh that has the key (traverse the scene). Not every mesh
has every key.

## Licences

MPFB itself is GPL-3.0-or-later (a tool; models made with it are free to use). Assets used and their licences:

| Asset | Pack | Author | Licence |
|-------|------|--------|---------|
| skins young_asian_male, young_asian_female, middleage_asian_female | makehuman_system_assets | MakeHuman | CC0 |
| eyes low-poly (+ brown_eye.png), eyebrow002/003/004/006, eyelashes01/02/03 | makehuman_system_assets | MakeHuman | CC0 |
| hair short02 (M) | makehuman_system_assets | MakeHuman | CC0 |
| clothes male_casualsuit01 (M shirt+trousers), shoes04 (M) | makehuman_system_assets | MakeHuman | CC0 |
| clothes toigo_halter_dress_with_fluted_skirt (F, P) | dress01 | Margaret Toigo | CC0 |
| clothes toigo_camisole_dress_with_full_skirt (W) | dress01 | Margaret Toigo | CC0 |
| ARKit face targets (10 kept of 52) | faceunits01 | Mika Suominen | CC0 |
| hair long01 (F), ponytail01 (D) | makehuman_system_assets | MakeHuman | CC0 |
| skin young_asian_female, eyebrow002, eyelashes01 (D) | makehuman_system_assets | MakeHuman | CC0 |
| hair elvs_50s_updo (P), elvs_braid_bun (W) | hair02 | Elvaerwyn | **CC-BY** (attribution required: credit "Elvaerwyn, MakeHuman community assets") |

Only the CC-BY hair needs attribution; everything else is CC0. The pallu strip is generated by `build_character.py`.
Original asset textures are not shipped; the GLBs contain re-tinted, downsized derivatives.

## Known limits

- Rest pose is an A-pose, not a T-pose. Standing hands are open.
- The saree is a long halter dress; the pallu is a simple weighted strip on the back (skinned to spine/shoulder bones by
  nearest-vertex weights), not a real drape. F and P only.
- Sleeve edges on M are jagged (cut by face, not remodelled); skin under the shirt is deleted except the forearms.
- M's "light stubble" is not modelled. No teeth or tongue meshes (open mouth shows a hollow).
- Any glTF importer that adds bone-shape helpers (Blender) shows extra "Icosphere" objects; they are not in the files.
- P and W have normal faces; the previz may hide them as per style.yaml.
