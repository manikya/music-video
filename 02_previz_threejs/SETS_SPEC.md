# Set-builder spec (src/sets/*.js)

Stylised **blockout** sets for a stick-figure previz of a slow, moody Sri Lankan music video. Readable shapes and silhouettes, not detail. Low-poly primitives, flat/standard materials, no textures, no external assets, no network loads.

- three.js **r187** (`import * as THREE from 'three'`), ES modules, plain JavaScript.
- Units are **metres**, **Y up**, ground at **y = 0** unless stated. Right-handed: +X right, −Z "into the screen" from a default camera at +Z.
- Lights use physical units (r155+): `PointLight(color, intensity_candela, distance, decay=2)`. A desk lamp ≈ 8–20 cd, a lantern ≈ 3–10 cd, a streetlamp ≈ 150 cd. **Sets add only practical lights** (lamps, lanterns, streetlamp, window glow). Sky, moon, sun, ambient, fog and tone mapping are handled by the core, not the sets.
- Materials: `MeshStandardMaterial` (roughness 0.6–1), or `MeshBasicMaterial` for emissive things (flames, lit windows, bokeh bulbs). Keep total triangles per set under ~150k. Use `InstancedMesh` for repeated things (tea bushes, rocks, bulbs, tiles).
- Deterministic: no `Math.random()`. Use the seeded `ctx.rng()` provided (returns 0..1).
- Animation must be a pure function of time: `update(t)` gets **song time in seconds** (it can jump backwards when scrubbing). No accumulated state.

## Module interface
Each file `src/sets/<name>.js` default-exports:
```js
export default function build(ctx) {
  // ctx = { THREE, rng, quality: 'high' | 'low' }
  const group = new THREE.Group();
  // ...build...
  return {
    group,                 // added to the scene by the core
    update(t) {},          // animate waves, curtains, flames, guests, foam...
    marks: { name: new THREE.Vector3(x, y, z), ... },  // named spots (see each set)
    options: {             // optional toggles the core may call per shot
      setVariant(name) {}, // e.g. bedroom: 'her' | 'his'
    },
  };
}
```
Also write `src/sets/index.js`:
```js
export const SETS = { coast, his_room, her_house, tea_path, veranda, bedroom, courtyard, street };
```
(import each module and map the names above).

## The sets and their fixed coordinates
The shot blocking already uses these coordinates. **Keep marks exactly where stated.**

### 1. `coast` — beach, cove, sea, headland cliff with his house (one big world)
- **Sea**: an animated water plane (gentle swells via vertex displacement in `update`, ~0.3–0.8 m), covering z < 0, x −150..150, extending to z −300. Dark slate blue `#1d2a36`, slightly glossy (roughness 0.35, metalness 0.1).
- **Beach**: wet dark sand from the shoreline **z = 0** to z = +30, x −80..25, sloping up gently to y = 1.5 at z = 30. Colour `#5a5048`.
- **Foam line**: a thin white, semi-transparent strip that slides up the sand and back along the shoreline (z between −0.5 and +2.5) on a ~7 s cycle. Must reach `marks.herBeach`.
- **Black boulders**: clusters of dark (#1a1a1c) irregular icosahedrons, radius 0.5–2.5 m, around x −30..−8, z −4..+3, plus a few in the surf. One big boulder at (−12, 0, −1.5), radius 2, for the wave-hit macro shot.
- **Headland / cliff**: a rocky mass rising to **y = 25** occupying x 26..90, z −15..+40, with a near-vertical face toward −X (the beach side) and toward −Z (the sea). Grass-green-grey top `#4a5242`, dark rock faces `#2a2a2c`.
- **Cliff edge mark**: `marks.cliffEdge = (27.5, 25, 2)`, the spot where he stands looking down-left toward the beach.
- **His house** on the headland: a simple walauwa-style block 10 × 4.5 × 8 m (x 40..50, z 4..12, sitting at y = 25), clay-tile hip roof (#8a4a32), white-ish walls (#cfc6b4). One window on the −X wall facing the beach, centred **(40, 26.6, 8)**, 1.2 × 1.5 m, emissive warm amber `#ffb35c` (MeshBasicMaterial) + a PointLight just outside it (amber, ~6 cd, distance 15). `marks.houseWindow = (40, 26.6, 8)`.
- **Palms**: 6–8 simple palms (curved trunk segments + 6 drooping fronds) on the headland near the house and 4 at the back of the beach (x −20..20, z 22..28). Fronds sway in `update`.
- Marks: `herBeach = (-2, 0, 1.2)` (she stands at the waterline), `beachWalkStart = (-25, 0, 1.5)`, `beachWalkEnd = (15, 0, 1.5)`, `boulder = (-12, 0, -1.5)`, `cliffEdge`, `houseWindow`, `footprints = (5, 0, 2)`.
- Optional: `options.setFootprints(visible, eraseAmount0to1)` — a single trail of ~10 small dark oval dents in the sand from (0, 0, 6) to the waterline at (5, 0, 0.5); as `eraseAmount` rises they fade from the water end.

### 2. `his_room` — his room / study (Scenes 1E, 2A, 3A, 7)
- Room interior x −2.5..2.5, z −2..+2, height 3.2. Dark teak floor `#3a2618`, lime-washed walls `#8f8778` (dim).
- **Window wall at z = −2**: window opening centred **(0, 1.65, −2)**, 1.2 w × 1.5 h, sill at y 0.9, with a thin teak frame and a cross mullion. Glass: a transparent plane (opacity 0.15) with slow vertical **rain streaks** (thin elongated quads or a scrolling texture made procedurally on a canvas is fine) animated in `update`.
- Beyond the window: a dark sea backdrop. A large plane at z −80, y −10 to 30, dark blue `#0e1a26`, with a lighter horizontal moonlit band at y ≈ 1. A small bright moon disk at (−25, 30, −90).
- **Desk** against the window: top centred (0, 0.76, −1.55), 1.4 × 0.7, teak. **Chair** at `marks.chair = (0, 0, -0.85)` (he sits facing −Z, toward the window).
- **Desk lamp** (tungsten, warm `#ffb070`) at (0.55, 0.76, −1.7): shade + PointLight ~10 cd, distance 6.
- **Pahana oil lamp** (traditional brass, a footed dish with a small flame) at **(−0.35, 0.76, −1.6)** = `marks.pahana`. Flame: small emissive cone `#ffaa44` flickering in `update` (scale/offset via sines), PointLight ~4 cd, distance 4, flickering intensity.
- Song notebook on the desk at **(0.05, 0.775, −1.45)** = `marks.notebookDesk`: a dark leather box 0.21 × 0.02 × 0.15. Pen next to it.
- **Bookshelf** on the back wall z = +1.9, x −2..0, shelves with book blocks.
- Marks: `chair`, `deskTop = (0, 0.76, -1.55)`, `window = (0, 1.65, -2)`, `pahana`, `notebookDesk`, `windowOutside = (0, 1.65, -2.6)`.

### 3. `her_house` — her doorway and warm hallway (Scene 2B)
- A wall plane at **z = 0** spanning x −4..4, with a **doorway** opening centred x = 0, 1.0 m wide, 2.2 m tall, with a timber door frame. She stands in the doorway at `marks.doorway = (0, 0, 0.1)`, facing −Z (toward a camera at −Z).
- **Hallway behind her (z > 0)**: warm, 2.5 m wide, 8 m deep, timber shutters on the side walls, a cane chair, 3–4 warm wall sconces (PointLights ~5 cd, `#ffbe78`).
- **Guests**: 4 simple grey faceless figures (capsule bodies + sphere heads, `#6a625a`) walking slowly back and forth across the hallway at z 3..6 (loop in `update`).
- A small plain framed photo on the hallway side wall at (1.2, 1.6, 2.5).
- The side the camera is on (z < 0) is a dim room: floor + a little ambient fill only.
- Marks: `doorway`, `motherHand = (-0.45, 1.1, -0.15)`.

### 4. `tea_path` — misty estate footpath (Scene 4)
- Gently rolling hillside ground x −60..60, z −40..40 (low-amplitude height variation, max ±1.5 m, but **flat (y = 0) within 1.5 m of the path**).
- **Path**: a muddy brown `#4a3a2c` strip **along the X axis at z = 0**, 0.8 m wide, from x −50 to +50, with a slight S-curve allowed only beyond |x| > 15.
- **Tea bushes**: dense rows of rounded, waist-high (0.9–1.1 m) dark green `#2f4a2c` bush blobs (instanced, slightly varied scale), in contour rows on both sides of the path, leaving the path clear (keep 0.5 m from the path edge).
- A few tall thin **shade trees** (grevillea-like: tall thin trunk + sparse canopy) scattered 10–40 m away.
- No lights needed (core adds fog and soft daylight).
- Marks: `pathLeft = (-12, 0, 0)`, `pathRight = (12, 0, 0)`, `passPoint = (0, 0, 0)`.

### 5. `veranda` — fantasy veranda over a misty valley (Scene 5)
- Wooden deck x −3..3, z −2.2..+2, at y = 0, warm teak planks. Wooden **railing** along z = −2.2 (posts + top rail, height 0.95). Two veranda posts at (±2.9, 0, −2.1) up to a roof edge at y = 2.8 (just a beam + overhang strip).
- **Small table** centred (0, 0, −0.8), top at **y = 0.72**, 0.8 × 0.6. Two simple wooden chairs: one at (−0.65, 0, −0.8) facing +X, one at (0.65, 0, −0.8) facing −X.
- On the table: two ceramic cups (`#efe6d6`) at (−0.15, 0.72, −0.8) and (0.15, 0.72, −0.8) with small saucers, and a brass tray. **Steam**: 2–3 small soft white translucent sprites rising and fading above each cup, looping in `update`.
- **Valley beyond**: layered hill silhouettes (3–4 large rounded ridges) from z −15 to −120, descending to y −40, tinted progressively lighter/hazier with distance (`#5d6b4a` → `#c8b890`).
- Marks: `tableTop = (0, 0.72, -0.8)`, `chairL = (-0.65, 0, -0.8)`, `chairR = (0.65, 0, -0.8)`, `cupL`, `cupR`.

### 6. `bedroom` — heritage bedroom; used for her room AND his room (Scenes 6A, 6B)
- Room x −3..3, z −2.5..+3, height 3.6. Dark timber floor, dim walls.
- **Four-poster bed**: mattress x −0.8..0.8, z −1.2..+0.9, top at **y = 0.6**, white sheets `#d8d4ca`, two pillows at **(−0.4, 0.68, −0.95)** and **(0.4, 0.68, −0.95)**. Four thin posts up to y = 2.2 with a frame on top. Headboard at z = −1.25.
- **Tall slatted windows** on the **x = −3** wall: two windows (z −1.5..−0.3 and z 0.6..1.8), each 2.2 m tall from y = 0.4, with vertical wooden slats. **Sheer curtains** (thin translucent planes with a few vertices) gently billowing in `update`.
- A small dark framed photo on the wall above the headboard at (0, 1.8, −2.45).
- Marks: `bedEdgeRight = (0.85, 0, 0.0)` (she sits on the right edge of the bed facing +X), `pillowL`, `pillowR`, `windowL = (-3, 1.5, -0.9)`.
- `options.setVariant('her' | 'his')`: `her` = bed neatly made, right pillow untouched; `his` = slightly rumpled sheet (a raised duvet bump along the left half). Visual difference can be small.

### 7. `courtyard` — lantern-lit evening gathering (Scene 8)
- Open square courtyard x −11..11, z −11..11, pale clay/stone tiled ground `#6e5d4c`.
- Low buildings on three sides (−X, −Z, +Z) with **clay-tile roof eaves** sloping toward the courtyard (#7a3e2a), white walls, timber pillars along the verandas. The **+X side** has a low wall with a **gate opening** centred at `marks.gate = (11, 0, 0)`, 2 m wide.
- **Hanging lanterns**: 3–4 strings of warm paper lanterns (small emissive spheres/cylinders `#ffcf8a`, ~10 per string) crossing the courtyard at y 3.2–3.8, sagging in the middle; 4–6 actual PointLights (~6 cd, distance 10, `#ffb766`) spread along them. Plus a string of tiny fairy-light points along the eaves.
- **Guests**: 10 simple faceless figures (capsule bodies + sphere heads; muted colours `#5e5850`, `#4a4f55`, `#6b5d50`, some saree-like flared lower bodies) standing in small groups mainly in the band z −3..+3 and x −4..+6, idle-swaying in `update`; 2 of them walk slowly along x between x −3 and +6 on loops (so they cross between his and her positions).
- Marks: `his = (-6, 0, 4)`, `hers = (5, 0, -3.5)`, `mother = (5.6, 0, -3.7)`, `gate`.

### 8. `street` — wet lane outside the courtyard (Scene 9)
- A narrow lane running along **−Z** from the gate: ground x −3..3, z 0..−40, wet dark asphalt (roughness 0.25, metalness 0.2, `#1c1f22`) so lights reflect.
- Garden walls (2 m, #5a5650) on both sides at x ±3 with dark foliage masses above them.
- **Streetlamp** on the right at (2.6, 0, −14): pole 4.5 m + lamp head; PointLight amber `#ffa850` ~150 cd, distance 30, plus a small emissive bulb.
- Behind the camera side, at z = +2 .. +8, the **courtyard glow**: a gate opening in a wall at z = +1 with warm emissive light coming through (a warm emissive plane + PointLight ~20 cd `#ffb766` at (0, 2, 3)).
- Marks: `gate = (0, 0, 1)`, `walkTo = (0, 0, -9)`, `lamp = (2.6, 4.5, -14)`.

## Quality bar
- Every set must run at 60 fps on a laptop at 1920×1080.
- Looks good in **low light**: the core will use dark skies and fog. Give silhouettes clear edges (strong value contrast between ground, objects and sky).
- No console errors. No `await`/network. No textures loaded from files (procedural `CanvasTexture` is fine).
- After writing the files, run `npx vite build` in this folder to make sure they compile (it will fail only on syntax/import errors because `src/main.js` may be incomplete; if main.js is missing, create a scratch `src/_setcheck.js` that imports `./sets/index.js` and builds each set with a dummy ctx, and point a temporary entry at it — then delete the scratch files).
