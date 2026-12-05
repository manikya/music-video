"""Build one rigged character with MPFB and export it as glTF binary.

  Blender -b --python build_character.py -- M            (M, F, P or W)
  Blender -b --python build_character.py -- M --keep     (also saves a .blend next to the GLB, in /tmp-like cache)

Needs: MPFB extension installed + asset packs installed (see install_assets.py / README.md).
Outputs: 02_previz_threejs/public/characters/<ID>.glb
"""
import bpy, bmesh, sys, os, math, json
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUTDIR = os.environ.get("OUT") or os.path.join(ROOT, "02_previz_threejs", "public", "characters")
CACHE = os.path.join(HERE, "_cache")
os.makedirs(OUTDIR, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
CID = argv[0]
KEEP_BLEND = "--keep" in argv

bpy.ops.preferences.addon_enable(module="bl_ext.blender_org.mpfb")
from bl_ext.blender_org.mpfb.services.humanservice import HumanService
from bl_ext.blender_org.mpfb.services.targetservice import TargetService
from bl_ext.blender_org.mpfb.services.assetservice import AssetService
from bl_ext.blender_org.mpfb.services.faceservice import FaceService
from bl_ext.blender_org.mpfb.services.objectservice import ObjectService
from bl_ext.blender_org.mpfb.entities.objectproperties import HumanObjectProperties

# --------------------------------------------------------------------------------------
# Character definitions (see project/style.yaml). Colours are sRGB 0-255.
# MakeHuman age macro: 0.5 = 25 y, 1.0 = 90 y, 0.1875 = 11 y  -> piecewise linear
# --------------------------------------------------------------------------------------
def age_macro(years):
    if years >= 25:
        return 0.5 + (years - 25) / 65.0 * 0.5
    if years < 11:                                   # MakeHuman: age 0 = 1 y, 0.1875 = 11 y
        return max(0.0, (years - 1) / 10.0 * 0.1875)
    return 0.1875 + (years - 11) / 14.0 * (0.5 - 0.1875)

RACE = {"asian": 0.40, "caucasian": 0.25, "african": 0.35}

CHARS = {
    "M": dict(
        gender=1.0, age=30, height=1.75, muscle=0.45, weight=0.42, proportions=0.5,
        skin="young_asian_male/young_asian_male.mhmat", skin_rgb=(134, 88, 60),
        eyes_img="brown_eye.png", eyebrows="eyebrow004/eyebrow004.mhclo", eyelashes="eyelashes02/eyelashes02.mhclo",
        brow_rgb=(18, 14, 12), hair=("hair", "short02/short02.mhclo", (14, 12, 12), "lum"),
        # clothes: (kind, fragment, [(part, colour, mode)], extra)
        outfit=[("clothes", "male_casualsuit01/male_casualsuit01.mhclo", "male_suit")],
        shoes=("clothes", "shoes04/shoes04.mhclo", (30, 26, 24)),
    ),
    "F": dict(
        gender=0.0, age=22, height=1.60, muscle=0.35, weight=0.30, proportions=0.5,
        skin="young_asian_female/young_asian_female.mhmat", skin_rgb=(142, 96, 68),
        eyes_img="brown_eye.png", eyebrows="eyebrow002/eyebrow002.mhclo", eyelashes="eyelashes01/eyelashes01.mhclo",
        brow_rgb=(18, 14, 12), hair=("hair", "long01/long01.mhclo", (15, 12, 12), "lum"),
        outfit=[],
    ),
    "P": dict(
        gender=0.0, age=50, height=1.56, muscle=0.40, weight=0.78, proportions=0.5,
        skin="middleage_asian_female/middleage_asian_female.mhmat", skin_rgb=(140, 94, 66),
        eyes_img="brown_eye.png", eyebrows="eyebrow003/eyebrow003.mhclo", eyelashes="eyelashes03/eyelashes03.mhclo",
        brow_rgb=(70, 64, 60), hair=("hair", "elvs_50s_updo/elvs_50s_updo.mhclo", (92, 88, 84), "lum"),
        outfit=[],
    ),
    "W": dict(
        gender=0.0, age=28, height=1.58, muscle=0.35, weight=0.35, proportions=0.5,
        skin="young_asian_female/young_asian_female.mhmat", skin_rgb=(148, 102, 74),
        eyes_img="brown_eye.png", eyebrows="eyebrow006/eyebrow006.mhclo", eyelashes="eyelashes02/eyelashes02.mhclo",
        brow_rgb=(18, 14, 12), hair=("hair", "elvs_braid_bun/elvs_braid_bun.mhclo", (16, 13, 13), "lum"),
        outfit=[("clothes", "toigo_camisole_dress_with_full_skirt/toigo_camisole_dress_with_full_skirt.mhclo", "flat:156,138,186")],
    ),
    "D": dict(
        gender=0.0, age=6, height=1.15, muscle=0.30, weight=0.35, proportions=0.5,
        skin="young_asian_female/young_asian_female.mhmat", skin_rgb=(150, 104, 76),
        eyes_img="brown_eye.png", eyebrows="eyebrow002/eyebrow002.mhclo", eyelashes="eyelashes01/eyelashes01.mhclo",
        brow_rgb=(24, 17, 14), hair=("hair", "ponytail01/ponytail01.mhclo", (14, 12, 12), "lum"),
        outfit=[], wear=dict(
            blouse=dict(rgb=(246, 226, 140), sleeve=0.30, hem=-0.03, neck=0.0, print=(214, 150, 70)),
            skirt=dict(top=0.05, hem=0.30, flare=0.10, pleats=0, tex="print", rgb=(246, 226, 140), ink=(214, 120, 90))),
    ),
    "S": dict(
        gender=1.0, age=3, height=0.95, muscle=0.30, weight=0.40, proportions=0.5,
        skin="young_asian_male/young_asian_male.mhmat", skin_rgb=(150, 104, 76),
        eyes_img="brown_eye.png", eyebrows="eyebrow004/eyebrow004.mhclo", eyelashes="eyelashes02/eyelashes02.mhclo",
        brow_rgb=(24, 17, 14), hair=("hair", "short02/short02.mhclo", (14, 12, 12), "lum"),
        outfit=[], waist_z=0.58, wear=dict(
            blouse=dict(rgb=(200, 220, 238), sleeve=0.30, hem=-0.09, neck=0.0),
            skirt=dict(top=-0.05, hem=0.31, flare=0.0, pleats=0, tex="plain", rgb=(86, 106, 148))),
    ),
}
# --- wardrobe variants: <persona>_<look>; each overrides keys of its persona's CHARS entry ---------------------
ALIAS = {"F": "F_day", "P": "P_saree"}          # legacy file names are copies of these variants
ALIAS_COPY = None
if CID in ALIAS:
    ALIAS_COPY, CID = CID, ALIAS[CID]
GOLD = (206, 166, 64)
VARIANTS = {
    "F_saree": dict(base="F", outfit=[], wear=dict(
        blouse=dict(rgb=(176, 134, 58), sleeve=0.50, hem=0.11, neck=0.075),
        skirt=dict(top=-0.045, hem=0.02, flare=0.05, pleats=8, band=True, tex="saree", rgb=(104, 18, 34), border=GOLD, bw=0.15),
        pallu=dict(rgb=(104, 18, 34), border=GOLD, bw=0.10, end=True))),
    "F_saree_gold": dict(base="F", outfit=[], wear=dict(
        blouse=dict(rgb=(150, 26, 34), sleeve=0.50, hem=0.11, neck=0.075),
        skirt=dict(top=-0.045, hem=0.02, flare=0.05, pleats=8, band=True, tex="saree", rgb=(226, 205, 150), border=(168, 22, 30), bw=0.15),
        pallu=dict(rgb=(226, 205, 150), border=(168, 22, 30), bw=0.10, end=True))),
    "F_day": dict(base="F", outfit=[], wear=dict(
        blouse=dict(rgb=(214, 206, 188), sleeve=0.45, hem=0.02, neck=0.05, print=(96, 110, 128)),
        skirt=dict(top=0.03, hem=0.03, flare=0.10, pleats=0, tex="print", rgb=(228, 222, 208), ink=(104, 120, 112)))),
    "F_night": dict(base="F", outfit=[], wear=dict(
        blouse=dict(rgb=(226, 222, 232), sleeve=0.30, hem=0.02, neck=0.07, ease=0.016, sleeve_ease=0.014),
        skirt=dict(top=0.03, hem=0.26, flare=0.085, fpow=1.1, ease=0.038, ease_fade=0.8, folds=(0.012, 7), wcap=1.0, ccap=0.85, front=0.3, pleats=0, tex="plain", rgb=(226, 222, 232), trim=True))),
    "M_home": dict(base="M", shoes=None, sleeve_frac=0.55, drop_trousers=True, shirt_rgb=(240, 238, 232), wear=dict(
        skirt=dict(top=0.02, hem=0.13, flare=0.03, pleats=3, tex="sarong", rgb=(236, 234, 226), ink=(92, 112, 140), band=True, knot=True))),
    "W_saree": dict(base="W", outfit=[], wear=dict(
        blouse=dict(rgb=(222, 210, 178), sleeve=0.50, hem=0.11, neck=0.075),
        skirt=dict(top=-0.045, hem=0.02, flare=0.05, pleats=8, band=True, tex="saree", rgb=(30, 104, 118), border=(214, 188, 120), bw=0.13),
        pallu=dict(rgb=(30, 104, 118), border=(214, 188, 120), bw=0.09, end=True))),
    "P_saree": dict(base="P", outfit=[], wear=dict(
        blouse=dict(rgb=(196, 190, 170), sleeve=0.50, hem=0.10, neck=0.07),
        skirt=dict(top=-0.03, hem=0.02, flare=0.05, pleats=7, band=True, tex="saree", rgb=(104, 124, 108), border=(150, 150, 140), bw=0.08, cotton=True),
        pallu=dict(rgb=(104, 124, 108), border=(150, 150, 140), bw=0.07, end=True, cotton=True))),
}
PERSONA = VARIANTS.get(CID, {}).get("base", CID)
C = dict(CHARS[PERSONA]); C.update({k: v for k, v in VARIANTS.get(CID, {}).items() if k != "base"})
if os.environ.get("HAIR"):                                   # preview override: HAIR=long01 (folder name == mhclo name)
    C["hair"] = ("hair", "%s/%s.mhclo" % ((os.environ["HAIR"],) * 2), C["hair"][2], "lum")

# Face expression keys we keep (ARKit names from MPFB's faceunits01 pack)
KEEP_KEYS = ["eyeBlinkLeft", "eyeBlinkRight", "mouthSmileLeft", "mouthSmileRight",
             "mouthFrownLeft", "mouthFrownRight", "browInnerUp", "browDownLeft", "browDownRight", "jawOpen"]

TEX = 1024

# --------------------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module="bl_ext.blender_org.mpfb")

def log(*a):
    print("[build]", *a, flush=True)

# 1. base human ------------------------------------------------------------------------
md = TargetService.get_default_macro_info_dict()
md.update(gender=C["gender"], age=age_macro(C["age"]), muscle=C["muscle"], weight=C["weight"],
          proportions=C["proportions"], height=0.5, race=dict(RACE))
base = HumanService.create_human(macro_detail_dict=md, scale=0.1)
base.name = CID

def body_height(obj):
    vg = obj.vertex_groups["body"].index
    zs = [v.co.z for v in obj.data.vertices if any(g.group == vg for g in v.groups)]
    return max(zs) - min(zs)

def set_height_macro(val):
    HumanObjectProperties.set_value("height", val, entity_reference=base)
    TargetService.reapply_macro_details(base)

# bisect the height macro so the *body* (no hair) hits the target height; refine with a final uniform scale
lo, hi = 0.0, 1.0
for _ in range(9):
    mid = (lo + hi) / 2
    set_height_macro(mid)
    bpy.context.view_layer.update()
    # evaluate shape keys: use the evaluated mesh
    dg = bpy.context.evaluated_depsgraph_get()
    ev = base.evaluated_get(dg)
    me = ev.to_mesh()
    vg = base.vertex_groups["body"].index
    zs = [me.vertices[v.index].co.z for v in base.data.vertices if any(g.group == vg for g in v.groups)]
    ev.to_mesh_clear()
    h = max(zs) - min(zs)
    if h < C["height"]:
        lo = mid
    else:
        hi = mid
log("height macro", mid, "body height", round(h, 3), "target", C["height"])

TargetService.bake_targets(base)            # bake modelling shape keys into the mesh
bpy.context.view_layer.objects.active = base

# 2. skin ------------------------------------------------------------------------------
skin_path = AssetService.find_asset_absolute_path(C["skin"], "skins")
HumanService.set_character_skin(skin_path, base, skin_type="GAMEENGINE")

# 3. rig (before assets, so MPFB auto-weights every asset to it) ---------------------------
rig = HumanService.add_builtin_rig(base, "game_engine")
rig.name = CID + "_rig"
log("rig bones", len(rig.data.bones))

# 4. face shape keys (ARKit units) ---------------------------------------------------------
FaceService.load_targets(base, load_microsoft_visemes=False, load_meta_visemes=False, load_arkit_faceunits=True)

def add_asset(kind, frag, atype=None, mat="GAMEENGINE"):
    p = AssetService.find_asset_absolute_path(frag, kind)
    assert p, (kind, frag)
    o = HumanService.add_mhclo_asset(p, base, asset_type=atype or kind.capitalize(), subdiv_levels=0, material_type=mat)
    log("added", frag, len(o.data.vertices), "verts")
    return o

eyes = add_asset("eyes", "low-poly/low-poly.mhclo", "Eyes", mat="GAMEENGINE")
brows = add_asset("eyebrows", C["eyebrows"], "Eyebrows")
lashes = add_asset("eyelashes", C["eyelashes"], "Eyelashes")
hair_kind, hair_frag, hair_rgb, hair_mode = C["hair"]
hair = add_asset(hair_kind, hair_frag, "Hair")
outfit_objs = []
for kind, frag, look in C["outfit"]:
    o = add_asset(kind, frag, "Clothes")
    outfit_objs.append((o, look))
shoe_obj = None
if C.get("shoes"):
    kind, frag, rgb = C["shoes"]
    shoe_obj = add_asset(kind, frag, "Clothes")

FaceService.interpolate_targets(base)

# measurements for the suit split from the armature (world space)
rig_pb = rig.data.bones
def bone_world(name, tail=False):
    b = rig_pb[name]
    return rig.matrix_world @ (b.tail_local if tail else b.head_local)
body_waist_z = bone_world("spine_01").z + 0.02 if "spine_01" in rig_pb else 1.0
pelvis_z = bone_world("pelvis").z
body_waist_z = pelvis_z + 0.075
elbow = bone_world("lowerarm_l"); wrist = bone_world("hand_l")
sleeve_x = abs(elbow.x) + 0.45 * (abs(wrist.x) - abs(elbow.x))     # roughly mid forearm
if C.get("sleeve_frac"):                                            # short sleeves: cut on the upper arm
    shoulder = bone_world("upperarm_l")
    sleeve_x = abs(shoulder.x) + C["sleeve_frac"] * (abs(elbow.x) - abs(shoulder.x))
def _sleeve_plane():
    pts = [bone_world(n) for n in ("upperarm_l", "lowerarm_l", "hand_l")]
    pts = [Vector((abs(p.x), p.y, p.z)) for p in pts]
    for a, b in zip(pts[:-1], pts[1:]):
        if a.x <= sleeve_x <= b.x:
            break
    t = (sleeve_x - a.x) / max(b.x - a.x, 1e-6)
    return a.lerp(b, t), (b - a).normalized()
SLEEVE_P, SLEEVE_AX = _sleeve_plane()
def sleeve_d(co):
    """(signed distance along the arm axis from the sleeve-cut plane, distance from the arm axis); mirrored for the right arm"""
    q = Vector((abs(co.x), co.y, co.z)) - SLEEVE_P
    d = q.dot(SLEEVE_AX)
    return d, (q - SLEEVE_AX * d).length
ROLLED_SLEEVES = any(l == "male_suit" for _, _, l in C["outfit"])
log("waist z", round(body_waist_z, 3), "sleeve cut x", round(sleeve_x, 3))


# 5. strip helper geometry + body hidden under clothes ------------------------------------
def delete_body_verts():
    bpy.context.view_layer.objects.active = base
    for m in list(base.modifiers):
        if m.type == "MASK":
            base.modifiers.remove(m)
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(base.data)
    bm.verts.ensure_lookup_table()
    deform = bm.verts.layers.deform.verify()
    names = {g.index: g.name for g in base.vertex_groups}
    del_idx = [i for i, n in names.items() if n.startswith("Delete.")]
    body_idx = base.vertex_groups["body"].index
    kill = []
    for v in bm.verts:
        d = v[deform]
        if body_idx not in d:
            kill.append(v)
        elif any((i in d and d[i] > 0.5) for i in del_idx):
            if C.get("drop_trousers") and v.co.z < body_waist_z:
                continue          # legs stay visible below the sarong
            if ROLLED_SLEEVES and v.co.z > body_waist_z and sleeve_d(v.co)[0] > -0.03 and abs(v.co.x) > 0.22:
                continue          # forearm below the rolled sleeve stays visible
            kill.append(v)
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    bmesh.update_edit_mesh(base.data)
    bpy.ops.object.mode_set(mode="OBJECT")

delete_body_verts()
log("body verts left", len(base.data.vertices))

# 6. materials ---------------------------------------------------------------------------
def find_img(obj, *hints):
    for m in obj.data.materials:
        if not m or not m.node_tree:
            continue
        for n in m.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image and any(h.lower() in (n.name + n.label).lower() for h in hints):
                return n.image
    return None

def img_to_np(img, size=TEX):
    im = img.copy()
    if im.size[0] != size or im.size[1] != size:
        im.scale(size, size)
    w, h = im.size
    a = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(h, w, 4)

def np_to_img(arr, name, alpha, jpeg=False):
    h, w, _ = arr.shape
    im = bpy.data.images.new(name, w, h, alpha=alpha)
    im.pixels.foreach_set(arr.astype(np.float32).ravel())
    im.file_format = "JPEG" if jpeg else "PNG"
    im.alpha_mode = "STRAIGHT"
    im.pack()
    return im

def srgb(rgb):
    return np.array(rgb, dtype=np.float32) / 255.0

def tint_retarget(arr, rgb):
    """scale texture so that its mean colour becomes rgb (keeps relative detail)"""
    m = arr[..., :3].reshape(-1, 3).mean(axis=0)
    out = arr.copy()
    out[..., :3] = np.clip(arr[..., :3] * (srgb(rgb) / np.maximum(m, 1e-4)), 0, 1)
    return out

def tint_lum(arr, rgb, contrast=1.0):
    lum = arr[..., :3].mean(axis=2)
    lm = max(lum.mean(), 1e-4)
    out = arr.copy()
    out[..., :3] = np.clip(srgb(rgb)[None, None, :] * ((lum / lm) ** contrast)[..., None], 0, 1)
    return out

def make_mat(name, *, image=None, color=None, alpha_clip=False, rough=0.8, spec=0.3, double=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    if image is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = image
        nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
        if alpha_clip:
            rnd = nt.nodes.new("ShaderNodeMath")        # ROUND(alpha) -> glTF exporter writes alphaMode MASK, cutoff 0.5
            rnd.operation = "ROUND"
            nt.links.new(t.outputs["Alpha"], rnd.inputs[0])
            nt.links.new(rnd.outputs["Value"], bsdf.inputs["Alpha"])
    else:
        bsdf.inputs["Base Color"].default_value = (*[c for c in _lin(color)], 1.0)
    if alpha_clip:
        mat.surface_render_method = "DITHERED"
        try:
            mat.blend_method = "CLIP"
            mat.alpha_threshold = 0.5
        except Exception:
            pass
    mat.use_backface_culling = not double
    return mat

def _lin(rgb):
    s = np.array(rgb, dtype=np.float32) / 255.0
    return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)

def set_single_material(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)

def alpha_from_sources(obj, arr):
    """merge a separate alpha-map texture (if any) into arr's alpha channel"""
    am = find_img(obj, "alpha")
    if am is not None:
        a = img_to_np(am, arr.shape[0])
        arr[..., 3] = a[..., :3].mean(axis=2) if a[..., 3].min() > 0.99 else a[..., 3]
    return arr

# skin ----
d = find_img(base, "diffuse")
raw = img_to_np(d)
arr = 0.5 * tint_retarget(raw, C["skin_rgb"]) + 0.5 * tint_lum(raw, C["skin_rgb"], 0.7)
arr[..., 3] = 1.0
skin_img = np_to_img(arr, CID + "_skin", False, jpeg=True)
set_single_material(base, make_mat(CID + "_skin", image=skin_img, rough=0.62, spec=0.35))

# eyes ----
eye_png = os.path.join(AssetService.get_asset_roots("eyes")[0], "materials", C["eyes_img"])
for r in AssetService.get_asset_roots("eyes"):
    cand = os.path.join(r, "materials", C["eyes_img"])
    if os.path.exists(cand):
        eye_png = cand
eimg = bpy.data.images.load(eye_png)
earr = img_to_np(eimg, 512)
earr[..., 3] = 1.0
set_single_material(eyes, make_mat(CID + "_eyes", image=np_to_img(earr, CID + "_eye", False, jpeg=True), rough=0.15, spec=0.8))

# brows / lashes / hair (alpha-cut) ----
def alpha_asset(obj, rgb, name, mode="lum", double=True, tex=512, post=None):
    img = find_img(obj, "diffuse")
    arr = img_to_np(img, tex)
    arr = alpha_from_sources(obj, arr)
    if post is not None:
        arr = post(arr)
    if arr[..., 3].min() > 0.99:                       # no alpha at all: derive from darkness / luminance
        pass
    if mode == "flat":                                  # plain colour (avoids pale fringes from the asset's white texels)
        arr[..., :3] = srgb(rgb)[None, None, :]
    else:
        arr = tint_lum(arr, rgb, 1.0) if mode == "lum" else tint_retarget(arr, rgb)
    set_single_material(obj, make_mat(name, image=np_to_img(arr, name, True), alpha_clip=True, rough=0.55, spec=0.3, double=double))

LONG_HAIR = hair_kind == "hair" and "long01" in hair_frag

def _smooth01(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)

def _hair_noise(n, scale, seed):
    """smooth 1D noise in [0,1] with ~`scale` samples per feature"""
    rng = np.random.default_rng(seed)
    k = max(2, int(n / scale) + 2)
    pts = rng.random(k)
    x = np.arange(n) / scale
    i = np.minimum(x.astype(int), k - 2)
    f = x - i
    f = f * f * (3 - 2 * f)
    return pts[i] * (1 - f) + pts[i + 1] * f

def shape_long_hair(obj):
    """long01: soft V/U hem + converging tips + volume waves + deliberate weights (head / neck / spine_03 chain)"""
    me = obj.data
    names = {g.index: g.name for g in obj.vertex_groups}
    z0, zc = 0.906, 1.20
    cy = bone_world("head").y
    nV = len(me.vertices)
    orig_z = np.array([v.co.z for v in me.vertices])
    # UV columns of the back panel; the two inner columns at the centre seam start higher (open slot): extend them to the hem too
    uvd = me.uv_layers.active.data
    vcol = {}
    for p_ in me.polygons:
        for li, vi in zip(p_.loop_indices, p_.vertices):
            u_, v_ = uvd[li].uv
            if u_ < 0.63 and v_ < 0.99:
                vcol.setdefault(int(round(u_ * 3000)), []).append((vi, li, v_))
    zlow_v = {}
    for k_, lst in vcol.items():
        zb = min(me.vertices[vi].co.z for vi, _, _ in lst)
        vb_ = min(v_ for _, _, v_ in lst)
        if zb > z0 + 0.01 and zb < 1.12:
            for vi, li, v_ in lst:
                zlow_v[vi] = zb
                uvd[li].uv[1] = 0.0106 + (v_ - vb_) * (0.99 - 0.0106) / (0.99 - vb_)
    for v in me.vertices:
        x, y, z = v.co.x, v.co.y, v.co.z
        ax_ = abs(x) / 0.12
        zl = zlow_v.get(v.index, z0)
        # hem profile: centre longest, sides ~8 cm higher (soft U/V) + lock-to-lock length variation
        hem = z0 + 0.075 * min(ax_, 1.15) ** 2.3 + 0.014 * math.sin(x * 47.0 + 0.8) + 0.010 * math.sin(x * 113.0 + 2.0)
        low = _smooth01((zc - z) / (zc - z0))                  # 1 at the old hem, 0 at zc
        if z < zc:
            z = hem + (z - zl) * (zc - hem) / (zc - zl)
        # tips converge toward the centre line (hair gathers as it falls), a little more in the middle than at the sides
        tipw = _smooth01((1.08 - orig_z[v.index]) / 0.18)
        x *= 1.0 - 0.16 * tipw
        # volume variation: gentle outward waves growing toward the ends + soft body at the crown / sides of the head
        th = math.atan2(x, y - cy)
        lowf = _smooth01((1.42 - orig_z[v.index]) / 0.30)
        wave = 0.5 + 0.5 * math.sin(5.0 * th + 7.0 * orig_z[v.index]) * math.cos(2.0 * th + 3.0 * orig_z[v.index])
        out = 0.011 * lowf * wave + 0.0035 * (1 - lowf) * (0.5 + 0.5 * math.sin(4.0 * th + 9.0 * orig_z[v.index]))
        d = Vector((x, y - cy, 0)); d = d.normalized() if d.length > 1e-6 else Vector((0, 1, 0))
        v.co = Vector((x + d.x * out, y + d.y * out, z))
    if os.environ.get("DBG"):
        cz = np.array([tuple(v.co) for v in me.vertices])
        for x0 in np.arange(-0.13, 0.13, 0.02):
            m_ = (cz[:, 0] >= x0) & (cz[:, 0] < x0 + 0.02)
            log("hair hem x %.2f minz %.3f n %d" % (x0, cz[m_, 2].min() if m_.any() else -1, m_.sum()))
        log("zlow columns", len(zlow_v), "of", len(vcol))
    # weights
    bone_set = [g.name for g in obj.vertex_groups if g.name in rig.data.bones]
    for n_ in ("head", "neck_01", "spine_01", "spine_02", "spine_03"):
        if n_ not in obj.vertex_groups:
            obj.vertex_groups.new(name=n_)
    gi = {g.name: g for g in obj.vertex_groups}
    for v in me.vertices:
        oz = orig_z[v.index]
        old = {names[g.group]: g.weight for g in v.groups if names[g.group] in rig.data.bones}
        s3 = 1.0 - _smooth01((oz - 1.18) / 0.20)
        hd = _smooth01((oz - 1.40) / 0.10)
        nk = max(0.0, 1.0 - s3 - hd)
        sp = {"spine_01": old.get("spine_01", 0) + old.get("pelvis", 0), "spine_02": old.get("spine_02", 0)}
        sp["spine_03"] = old.get("spine_03", 0) + sum(w for k, w in old.items() if k not in ("head", "neck_01", "spine_01", "spine_02", "spine_03", "pelvis"))
        if oz > 1.2:
            sp = {"spine_03": 1.0}
        tot = sum(sp.values()) or 1.0
        new = {"head": hd, "neck_01": nk}
        for k, w in sp.items():
            new[k] = new.get(k, 0) + s3 * w / tot
        for g in list(v.groups):
            obj.vertex_groups[g.group].remove([v.index])
        for k, w in new.items():
            if w > 1e-4:
                gi[k].add([v.index], w, "REPLACE")

def hair_taper_alpha(arr):
    """rebuild the alpha of long01's lower ~12%: clean base + staggered, tapering strand tips (graduated, not noisy)"""
    H, W = arr.shape[:2]
    vb = int(0.145 * H)
    base_a = arr[vb, :, 3].copy()                            # clean alpha one row above the noisy tips
    # lock-wise stagger: strand width 8 px, strand length = smooth group noise + small individual noise
    col = np.arange(W)
    k = col // 8
    rg = _hair_noise(W // 8 + 2, 7.0, 11)[k]
    ri = np.random.default_rng(3).random(W // 8 + 2)[k]
    r = np.clip(0.4 * rg + 0.6 * ri, 0, 1) ** 1.4
    v_tip = 0.016 + 0.0 * col
    span = 0.065
    vk = v_tip + span * r                                     # per-strand tip row (as v)
    off = ((col % 8) + 0.5) / 8 - 0.5                         # -0.5..0.5 across the strand
    yy = (np.arange(H) + 0.5) / H
    out = arr[..., 3].copy()
    for y in range(vb):
        v = yy[y]
        grow = np.clip((v - vk) / 0.05, 0, 1)                 # strand thickens over 5% of the texture height
        present = (v >= vk) & (np.abs(off) <= 0.5 * np.clip(grow + 0.25, 0, 1))
        out[y, :] = np.where(present, base_a, 0.0)
    out[: int(0.012 * H), :] = 0.0
    arr[..., 3] = out
    return arr

if LONG_HAIR:
    shape_long_hair(hair)

alpha_asset(brows, C["brow_rgb"], CID + "_brows", "flat" if CID in ("D", "S") else "lum", tex=256)
alpha_asset(lashes, (12, 10, 10), CID + "_lashes", "lum", tex=256)
alpha_asset(hair, hair_rgb, CID + "_hair", hair_mode, tex=TEX, post=hair_taper_alpha if LONG_HAIR else None)

# clothes ----
def cloth_material(obj, look, tag):
    if look.startswith("flat:"):
        rgb = tuple(int(x) for x in look[5:].split(","))
        set_single_material(obj, make_mat(tag, color=rgb, rough=0.85, spec=0.2, double=True))
        return
    raise ValueError(look)

for o, look in outfit_objs:
    if look == "male_suit":
        continue   # handled by split_male_suit below
    cloth_material(o, look, CID + "_cloth")

def shirt_sleeve_hem(bm, waist_z):
    """narrow hem band on the cut sleeve ends: a loop 1.2 cm from the edge, the band pushed out 3.5 mm (a visible step),
    and a rolled-in lip (second ring turned back inside the sleeve) so the end has thickness instead of being a bare tube"""
    uvl = bm.loops.layers.uv.verify()
    deform = bm.verts.layers.deform.verify()
    for sg in (1.0, -1.0):
        P = Vector((SLEEVE_P.x * sg, SLEEVE_P.y, SLEEVE_P.z)); AXs = Vector((SLEEVE_AX.x * sg, SLEEVE_AX.y, SLEEVE_AX.z))
        sel = [f for f in bm.faces if f.calc_center_median().z > waist_z and f.calc_center_median().x * sg > 0.25 and (f.calc_center_median() - P).dot(AXs) > -0.06]
        if not sel:
            continue
        ed = list({e for f in sel for e in f.edges}); vt = list({v for f in sel for v in f.verts})
        bmesh.ops.bisect_plane(bm, geom=sel + ed + vt, dist=1e-5, plane_co=P - AXs * 0.012, plane_no=AXs)
        ring = []
        for v in bm.verts:
            if v.co.x * sg < 0.25 or v.co.z < waist_z:
                continue
            dd = (v.co - P).dot(AXs)
            if -0.0125 < dd < 0.0008:
                rv = (v.co - P) - AXs * dd
                if rv.length < 0.12 and rv.length > 1e-5:
                    v.co += rv.normalized() * 0.0035
                    if dd > -0.0008 and v.is_boundary:
                        ring.append((v, rv.normalized()))
        newv = {}
        for v, rv in ring:
            nv = bm.verts.new(v.co - rv * 0.0062 - AXs * 0.0065)
            for k_, w_ in v[deform].items():
                nv[deform][k_] = w_
            newv[v] = nv
        for e in [e for e in bm.edges if e.is_boundary and e.verts[0] in newv and e.verts[1] in newv]:
            a_, b_ = e.verts
            try:
                f = bm.faces.new((a_, b_, newv[b_], newv[a_]))
            except ValueError:
                continue
            for lp in f.loops:
                lp[uvl].uv = lp.vert.link_loops[0][uvl].uv if lp.vert in newv else a_.link_loops[0][uvl].uv
            f.smooth = True
    bm.normal_update()

# male shirt + trousers live in one mesh/one texture: split at the waist, tint each part separately
def split_male_suit(obj):
    img = find_img(obj, "diffuse")
    tex = img_to_np(img, TEX)
    bpy.context.view_layer.objects.active = obj
    # split by world-space height of face centres; waistline in metres
    waist_z = body_waist_z
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    lower = [f for f in bm.faces if f.calc_center_median().z < waist_z]
    # BOTH parts keep the same object (single mesh, two material slots) so weights stay intact
    for f in bm.faces:
        f.material_index = 0
    for f in lower:
        f.material_index = 1
    # shorten sleeves ("rolled once"): drop upper-body faces beyond the mid forearm
    keep = []
    for f in bm.faces:
        c = f.calc_center_median()
        dd, pp = sleeve_d(c)
        if f.material_index == 0 and dd > 0 and abs(c.x) > 0.25 and c.z > waist_z:
            keep.append(f)
    bmesh.ops.delete(bm, geom=keep, context="FACES")
    # straighten the cut: boundary verts of the sleeve go exactly onto the cut plane (perpendicular to the arm axis)
    for v in bm.verts:
        if v.is_boundary and v.co.z > waist_z:
            dd, pp = sleeve_d(v.co)
            if abs(v.co.x) > 0.25 and abs(dd) < 0.07:
                sg = 1.0 if v.co.x >= 0 else -1.0
                v.co -= Vector((SLEEVE_AX.x * sg, SLEEVE_AX.y, SLEEVE_AX.z)) * dd
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    shirt_sleeve_hem(bm, waist_z)
    if os.environ.get("DBG"):
        rem = [(round(sleeve_d(f.calc_center_median())[0], 3), round(sleeve_d(f.calc_center_median())[1], 3), round(f.calc_center_median().x, 2)) for f in bm.faces if f.calc_center_median().z > waist_z and abs(f.calc_center_median().x) > 0.3]
        log("SLEEVE P", SLEEVE_P, SLEEVE_AX, "far faces", len(rem), sorted(rem, key=lambda r: -r[0])[:6])
    if C.get("drop_trousers"):
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index == 1], context="FACES")
    shirt = tint_lum(tex, C.get("shirt_rgb", (226, 218, 196)), 0.8)
    shirt[..., 3] = 1.0
    trou = tint_lum(tex, (40, 38, 44), 0.9)
    trou[..., 3] = 1.0
    obj.data.materials.clear()          # must happen before bm.to_mesh (clear() resets face material indices)
    obj.data.materials.append(make_mat(CID + "_shirt", image=np_to_img(shirt, CID + "_shirt", False, jpeg=True), rough=0.85, spec=0.2, double=True))
    if not C.get("drop_trousers"):
        obj.data.materials.append(make_mat(CID + "_trousers", image=np_to_img(trou, CID + "_trousers", False, jpeg=True), rough=0.9, spec=0.2, double=True))
    bm.to_mesh(obj.data)
    bm.free()

for o, look in outfit_objs:
    if look == "male_suit":
        split_male_suit(o)

if shoe_obj is not None:
    set_single_material(shoe_obj, make_mat(CID + "_shoes", color=C["shoes"][2], rough=0.6, spec=0.4))

# 7. optional pallu (draped cloth strip) for F and P --------------------------------------
def make_pallu(rgb):
    """A long cloth strip from the left shoulder, diagonally across the back to the right hip, weighted to the
    spine / shoulder / upper-arm bones by copying the nearest body weights."""
    mesh = bpy.data.meshes.new(CID + "_pallu")
    obj = bpy.data.objects.new(CID + "_pallu", mesh)
    bpy.context.scene.collection.objects.link(obj)
    sh_l = bone_world("clavicle_l", tail=True)         # left shoulder point
    hip_r = bone_world("thigh_r")                       # right hip
    n_len, n_w = 14, 3
    # torso depth: take the body mesh bounding box at that height
    bm = bmesh.new()
    verts = []
    top = Vector((sh_l.x * 0.8, 0.0, sh_l.z + 0.01))
    bot = Vector((hip_r.x * 0.9, 0.0, hip_r.z - 0.02))
    # back surface y(z): sample body mesh behind the spine
    def back_y(x, z):
        best = None
        for src in [base] + [o for o, _ in outfit_objs]:      # body + dress shell (body verts under the dress are deleted)
            for v in src.data.vertices:
                p = v.co
                if abs(p.z - z) < 0.012 and abs(p.x - x) < 0.05 and (best is None or p.y > best):
                    best = p.y
        return best if best is not None else 0.1
    width = 0.20
    for i in range(n_len + 1):
        t = i / n_len
        c = top.lerp(bot, t)
        # slight S-curve flow
        c.x += 0.01 * math.sin(t * math.pi * 2)
        yb = max([back_y(c.x + dx, c.z) for dx in (-0.04, 0, 0.04)])
        row = []
        for j in range(n_w):
            s = (j / (n_w - 1) - 0.5) * width
            # offset the strip along the slanted direction normal (in the XZ plane)
            d = (bot - top).normalized()
            nrm = Vector((d.z, 0, -d.x))
            pos = Vector((c.x + nrm.x * s, yb + 0.008 + 0.004 * math.sin(t * 6.0 + j), c.z + nrm.z * s))
            row.append(bm.verts.new(pos))
        verts.append(row)
    for i in range(n_len):
        for j in range(n_w - 1):
            bm.faces.new((verts[i][j], verts[i][j + 1], verts[i + 1][j + 1], verts[i + 1][j]))
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(make_mat(CID + "_pallu", color=tuple(max(0, int(c * 0.9)) for c in rgb), rough=0.9, spec=0.2, double=True))
    # weights: data transfer from the body (nearest vertex)
    obj.parent = base.parent
    bpy.context.view_layer.objects.active = obj
    for g in base.vertex_groups:
        obj.vertex_groups.new(name=g.name)
    dt = obj.modifiers.new("dt", "DATA_TRANSFER")
    dt.object = base
    dt.use_vert_data = True
    dt.data_types_verts = {"VGROUP_WEIGHTS"}
    dt.vert_mapping = "POLYINTERP_NEAREST"
    bpy.ops.object.modifier_apply(modifier="dt")
    # shade + subsurf-free smoothing
    for p in obj.data.polygons:
        p.use_smooth = True
    am = obj.modifiers.new("Armature", "ARMATURE")
    am.object = rig
    return obj

pallu_obj = make_pallu(C["pallu"]) if "pallu" in C else None


# 7b. procedural garments (blouse, saree skirt with pleats, pallu, sarong, long skirt, nightdress) -----------------
# All garments are shells generated around the body surface (BVH raycast / nearest-point push-out), so they follow
# each persona's body morphs.  Skirts get hand-made smooth weights; blouse / pallu copy the nearest body weights.
from mathutils.bvhtree import BVHTree

ARM_KEYS = ("upperarm", "lowerarm", "hand", "thumb", "index", "middle", "ring", "pinky", "clavicle")

def _body_arrays():
    names = {g.index: g.name for g in base.vertex_groups}
    co, arm = [], []
    for v in base.data.vertices:
        co.append(tuple(v.co))
        w = sum(g.weight for g in v.groups if any(k in names[g.group] for k in ARM_KEYS[:-1]))
        arm.append(w > 0.5)
    return np.array(co), np.array(arm)

def _bvh(exclude_arms):
    bm = bmesh.new(); bm.from_mesh(base.data)
    if exclude_arms:
        _, arm = _body_arrays()
        bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(arm)[0]], context="VERTS")
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    t = BVHTree.FromBMesh(bm); bm.free()
    return t

def _smooth01(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)

def _push(bv, p, off, snap=False):
    """keep point p at least `off` outside the body surface (snap=True: put it exactly on the offset surface)"""
    loc, n, _, d = bv.find_nearest(p)
    if loc is None:
        return p
    side = (p - loc).dot(n)
    if snap or side < off:
        return loc + n * off
    return p

def _push_h(bv, p, off, z):
    """push out of the body but keep the height z (clean horizontal hem / top rings)"""
    for _ in range(3):
        loc, n, _, d = bv.find_nearest(p)
        if loc is None:
            break
        side = (p - loc).dot(n)
        if side < off:
            p = p + n * (off - side)
        p.z = z
    return p

def _push_u(bv, p, off):
    """unsigned push-out (works with surfaces of unknown orientation)"""
    loc, n, _, d = bv.find_nearest(p)
    if loc is None:
        return p
    v = p - loc
    if v.length < off:
        v = v.normalized() if v.length > 1e-6 else n
        return loc + v * off
    return p

def _grid_mesh(name, rows, uvs, closed_cols, flat_cols=()):
    """rows: list of lists of Vector; uvs: list of lists of (u,v); closed_cols: wrap last column to first"""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [[bm.verts.new(p) for p in r] for r in rows]
    uvl = bm.loops.layers.uv.new("UVMap")
    nr, nc = len(rows), len(rows[0])
    ncf = nc if closed_cols else nc - 1
    for i in range(nr - 1):
        for j in range(ncf):
            j2 = (j + 1) % nc
            try:
                f = bm.faces.new((vs[i][j], vs[i][j2], vs[i + 1][j2], vs[i + 1][j]))
            except ValueError:
                continue
            uu = [uvs[i][j], uvs[i][j2 if j2 else (nc if closed_cols else 0)] if False else None]
            corners = [(i, j, j), (i, j2, j + 1), (i + 1, j2, j + 1), (i + 1, j, j)]
            for lp, (ri, cj, cu) in zip(f.loops, corners):
                u, v = uvs[ri][min(cu, len(uvs[ri]) - 1)]
                lp[uvl].uv = (u, v)
            f.smooth = j not in flat_cols
    bm.normal_update()
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj

def _finish(obj, mat, weights="nearest"):
    obj.data.materials.append(mat)
    obj.parent = base.parent
    for g in base.vertex_groups:
        if g.name in rig.data.bones:
            obj.vertex_groups.new(name=g.name)
    if weights == "nearest":
        bpy.context.view_layer.objects.active = obj
        dt = obj.modifiers.new("dt", "DATA_TRANSFER")
        dt.object = base; dt.use_vert_data = True
        dt.data_types_verts = {"VGROUP_WEIGHTS"}; dt.vert_mapping = "POLYINTERP_NEAREST"
        bpy.ops.object.modifier_apply(modifier="dt")
    am = obj.modifiers.new("Armature", "ARMATURE"); am.object = rig
    return obj

# ---- textures (numpy, rows start at the bottom: v=0 is the hem / the pallu's left edge) ----
def _weave(h, w, base_rgb, amp=0.04, seed=1):
    rng = np.random.default_rng(seed)
    a = np.ones((h, w, 4), np.float32); a[..., :3] = srgb(base_rgb)
    thread = (rng.random((h, 1)) - 0.5) * amp + (rng.random((1, w)) - 0.5) * amp
    fine = np.sin(np.arange(w) * 2.4)[None, :] * 0.012 + np.sin(np.arange(h) * 2.4)[:, None] * 0.012
    a[..., :3] *= (1.0 + thread + fine)[..., None]
    return a

def _band(a, v0, v1, rgb, axis=0):
    h, w, _ = a.shape
    if axis == 0:
        a[int(v0 * h):int(v1 * h), :, :3] = srgb(rgb)
    else:
        a[:, int(v0 * w):int(v1 * w), :3] = srgb(rgb)

def tex_saree(base_rgb, border, bw, role, end=False, cotton=False, S=512):
    """role 'skirt': u wraps around, v=0 hem.  role 'pallu': u across the width, v along the length (v=1 = free end)"""
    a = _weave(S, S, base_rgb, 0.03 if cotton else 0.05)
    d = tuple(int(c * 0.55) for c in border)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
    def border_stripe(coord, w0):
        """returns mask of the border (with inner pin-stripes) as function of 'coord' (0 at the outer edge)"""
        _band_mask = coord < w0
        return _band_mask
    def paint(mask, rgb, mix=1.0):
        a[..., :3] = np.where(mask[..., None], srgb(rgb) * (1 - mix) + a[..., :3] * mix if mix < 1 else srgb(rgb), a[..., :3])
    # scattered small buttas (motifs) on the field
    rng = np.random.default_rng(5)
    if role == "skirt":
        edge = yy                                    # distance from hem
        # one strong border + thin inner stripe
        paint(edge < bw, border)
        paint((edge > bw * 0.12) & (edge < bw * 0.20), d)
        paint((edge > bw * 0.62) & (edge < bw * 0.72), d)
        zig = (np.abs(((xx * 24) % 1.0) - 0.5) * 2 * bw * 0.22 + bw * 0.28)
        paint((edge > bw * 0.28) & (edge < zig + bw * 0.1) & (edge < bw * 0.58), d)
        paint((edge > bw + 0.012) & (edge < bw + 0.02), border)
        for _ in range(0 if cotton else 150):
            cx, cy = rng.random(), bw + 0.05 + rng.random() * (0.95 - bw)
            m = ((xx - cx) ** 2 + (yy - cy) ** 2) < 0.0000 + 0.0035 ** 2
            paint(m, border)
    else:
        edge = np.minimum(xx, 1 - xx)               # distance from either long edge
        paint(edge < bw, border)
        paint((edge > bw * 0.12) & (edge < bw * 0.2), d)
        paint((edge > bw * 0.62) & (edge < bw * 0.72), d)
        if end:                                      # decorated free end of the pallu
            paint(yy > 0.88, border)
            for k, (v0, v1, rgb) in enumerate(((0.88, 0.905, d), (0.93, 0.945, base_rgb), (0.955, 0.97, base_rgb), (0.865, 0.88, border))):
                paint((yy > v0) & (yy < v1), rgb)
            zig = (np.abs(((xx * 14) % 1.0) - 0.5) * 2 * 0.03 + 0.975)
            paint((yy > 0.975) & (yy < zig + 0.02), d)
            paint((yy > 0.78) & (yy < 0.86) & (np.abs(np.sin(xx * 3.1416 * 10) * np.sin(yy * 3.1416 * 36)) > 0.62), border)
        for _ in range(0 if cotton else 70):
            cx, cy = bw + 0.04 + rng.random() * (1 - 2 * bw - 0.08), 0.05 + rng.random() * 0.72
            paint(((xx - cx) ** 2 + (yy - cy) ** 2) < 0.006 ** 2, border)
    # re-apply weave shading over everything for a cloth feel
    n = _weave(S, S, (255, 255, 255), 0.05 if not cotton else 0.07, seed=9)
    a[..., :3] = np.clip(a[..., :3] * n[..., :3], 0, 1)
    a[..., 3] = 1.0
    return a

def tex_hem(base_rgb, S=256, print_=None):
    """plain weave with a darker narrow hem band at the bottom (v < 0.17) and a stitch line (v ~ 0.18)"""
    a = _weave(S, S, base_rgb, 0.05)
    a[: int(0.17 * S), :, :3] *= 0.9
    a[int(0.175 * S): int(0.2 * S), :, :3] *= 0.7
    a[..., 3] = 1.0
    return a

def tex_print(base_rgb, ink, S=512):
    a = _weave(S, S, base_rgb, 0.05)
    rng = np.random.default_rng(7)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
    for gy in range(14):
        for gx in range(14):
            cx = (gx + 0.5 * (gy % 2) + 0.5) / 14 + (rng.random() - 0.5) * 0.01
            cy = (gy + 0.5) / 14
            for k in range(5):                                         # little five-petal flower
                ang = k * 2 * np.pi / 5
                px, py = cx + np.cos(ang) * 0.011, cy + np.sin(ang) * 0.011
                m = ((xx - px) ** 2 + (yy - py) ** 2) < 0.0062 ** 2
                a[..., :3] = np.where(m[..., None], srgb(ink) * 0.85 + srgb(base_rgb) * 0.15, a[..., :3])
    a[..., 3] = 1.0
    return a

def tex_plain(base_rgb, trim, S=512):
    a = _weave(S, S, base_rgb, 0.05)
    if trim:                                                           # white lace-like scalloped hem band
        yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
        sc = 0.06 + 0.02 * np.abs(np.sin(xx * np.pi * 36))
        a[..., :3] = np.where((yy < sc)[..., None], srgb((244, 242, 240)), a[..., :3])
        a[..., :3] = np.where(((yy > 0.09) & (yy < 0.1))[..., None], srgb((244, 242, 240)), a[..., :3])
    a[..., 3] = 1.0
    return a

def tex_sarong(base_rgb, ink, S=512):
    a = _weave(S, S, base_rgb, 0.05)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
    a_ink = srgb(ink)
    # check pattern: wide + narrow stripes both ways
    for coord in (xx, yy):
        wide = ((coord * 8) % 1.0) < 0.16
        thin = (((coord * 8) + 0.5) % 1.0) < 0.05
        a[..., :3] = np.where(wide[..., None], a[..., :3] * 0.55 + a_ink * 0.45, a[..., :3])
        a[..., :3] = np.where(thin[..., None], a[..., :3] * 0.8 + a_ink * 0.2, a[..., :3])
    a[..., 3] = 1.0
    return a

# ---- measurements ----
BCO, BARM = _body_arrays()
BV_FULL = _bvh(False)
BV_TORSO = _bvh(True)

def slice_box(z, dz=0.015):
    m = (np.abs(BCO[:, 2] - z) < dz) & ~BARM
    if not m.any():
        return None
    p = BCO[m]
    return p[:, 0].min(), p[:, 0].max(), p[:, 1].min(), p[:, 1].max()

def nat_waist_z():
    best = None
    for z in np.arange(pelvis_z + 0.03, pelvis_z + 0.32, 0.01):
        b = slice_box(z)
        if b is None:
            continue
        wdt = (b[1] - b[0]) * (b[3] - b[2])
        if best is None or wdt < best[0]:
            best = (wdt, z)
    return best[1]

def _front_ray(x, z):
    hit = BV_FULL.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    return hit[0]

def _back_ray(x, z):
    hit = BV_FULL.ray_cast(Vector((x, 1.0, z)), Vector((0, -1, 0)))
    return hit[0]

def _sarong_knot(obj, top_z, rx0=None):
    """tucked-roll knot at the front waist: two twisted fabric rolls crossing over the waistband roll (spiral folds along each roll),
    plus a short folded tail hanging from the crossing.  Mapped onto the sarong's own check texture, pelvis weights."""
    n_old = len(obj.data.vertices)
    bm = bmesh.new(); bm.from_mesh(obj.data)
    uvl = bm.loops.layers.uv.verify()
    zc = top_z - 0.036
    y_ref = _front_ray(0.075, top_z - 0.05).y
    def front_y(x, z):
        for xx_ in (x, x * 0.6, 0.0, 0.05):
            h = _front_ray(xx_, z)
            if h is not None:
                return max(h.y, y_ref - 0.05)
        return y_ref
    def tube(pts, rad, ncol=22, twist=1.0, fold=0.12, flat=0.78, lift=0.0, uv0=(0.12, 0.86)):
        """pts: list of (x, z); rad: function(s) -> radius; ring frame follows the path on the body's front surface"""
        n = len(pts)
        cen = []
        for i, (x, z) in enumerate(pts):
            s = i / (n - 1)
            cen.append(Vector((x, front_y(x, z) - (0.034 + lift + 0.55 * rad(s)) - 0.003 * math.sin(s * 9.0), z)))
        rings = []
        ulen = 0.0
        for i in range(n):
            s = i / (n - 1)
            T = (cen[min(i + 1, n - 1)] - cen[max(i - 1, 0)]).normalized()
            N = Vector((0, -1, 0)); N = (N - T * N.dot(T)).normalized()
            B = T.cross(N).normalized()
            r0 = rad(s)
            if i:
                ulen += (cen[i] - cen[i - 1]).length
            ring = []
            for j in range(ncol):
                th = j * 2 * math.pi / ncol
                rr = r0 * (1.0 + fold * math.sin(3 * (th + twist * s * math.pi * 2)))     # spiral folds = twisted cloth
                ring.append(cen[i] + N * math.cos(th) * rr * flat + B * math.sin(th) * rr)
            rings.append((ring, ulen))
        vs = [[bm.verts.new(p) for p in r] for r, _ in rings]
        for i in range(n - 1):
            for j in range(ncol):
                j2 = (j + 1) % ncol
                f = bm.faces.new((vs[i][j], vs[i][j2], vs[i + 1][j2], vs[i + 1][j]))
                for lp, (ii, jj) in zip(f.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))):
                    lp[uvl].uv = (uv0[0] + rings[ii][1] / 0.9, uv0[1] + (jj / ncol) * 0.11)    # same scale as the skirt's check
    def line(p0, p1, n=28, bow=0.0):
        return [(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t + bow * math.sin(math.pi * t)) for t in (i / (n - 1) for i in range(n))]
    taper = lambda r0: (lambda s: r0 * (0.25 + 0.75 * math.sin(math.pi * min(max(s, 0.0), 1.0)) ** 0.55))
    tube(line((0.012, zc + 0.012), (0.135, zc - 0.034), bow=0.010), taper(0.0215), twist=0.9, uv0=(0.10, 0.84))
    tube(line((0.122, zc + 0.026), (0.040, zc - 0.062), bow=-0.008), taper(0.0185), twist=-0.7, lift=0.012, uv0=(0.30, 0.86))
    # hanging tail: strip with longitudinal folds, narrow top tucked under the crossing
    NRt, NCt = 20, 9
    rows_ = []
    x0, z0 = 0.078, zc - 0.040
    for k in range(NRt):
        t = k / (NRt - 1)
        zz = z0 - t * 0.17
        xc = x0 + 0.020 * math.sin(t * 2.2) + 0.012 * t
        wd = 0.042 + 0.030 * t
        row = []
        for j in range(NCt):
            u = j / (NCt - 1) - 0.5
            xx = xc + u * wd
            y = front_y(xx, zz) - (0.050 - 0.026 * t) - 0.006 * math.sin(u * 9.0 + 3.0 * t) * min(1.0, t * 3.0)
            row.append(bm.verts.new((xx, y, zz)))
        rows_.append(row)
    for k in range(NRt - 1):
        for j in range(NCt - 1):
            f = bm.faces.new((rows_[k][j], rows_[k][j + 1], rows_[k + 1][j + 1], rows_[k + 1][j]))
            for lp, (kk, jj) in zip(f.loops, ((k, j), (k, j + 1), (k + 1, j + 1), (k + 1, j))):
                lp[uvl].uv = (0.42 + (jj / (NCt - 1)) * 0.06, 0.84 - kk / (NRt - 1) * 0.18)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(obj.data); bm.free()
    obj.vertex_groups["pelvis"].add(list(range(n_old, len(obj.data.vertices))), 1.0, "REPLACE")

def make_skirt(spec, waist_z):
    kind = spec["tex"]
    ankle = bone_world("foot_l").z
    top_z = waist_z + spec["top"]
    hem_z = ankle + spec["hem"] if kind != "sarong" else ankle + spec["hem"]
    NR = 70
    L_ = top_z - hem_z
    d_top = np.concatenate([np.linspace(0, 0.07, 12), np.linspace(0.07, L_, NR - 11)[1:]])   # dense rows at the waistband
    zs = top_z - d_top
    prof = []
    for z in zs:
        b = None; dz = 0.015
        while b is None:
            b = slice_box(z, dz); dz *= 2
        prof.append([max(abs(b[0]), abs(b[1])), (b[2] + b[3]) / 2, (b[3] - b[2]) / 2])
    prof = np.array(prof)
    k = 5
    ker = np.ones(k) / k
    for c in range(3):
        padded = np.pad(prof[:, c], (k, k), mode="edge")
        prof[:, c] = np.convolve(padded, ker, mode="same")[k:-k]
    # column angles (degrees, 0 = centre front, +90 = character's left); pleat zone gets dense columns
    n_pl = spec["pleats"]
    if n_pl:
        z0, z1 = (-8.0, 46.0) if kind == "saree" else (-4.0, 30.0)
        zone = list(np.linspace(z0, z1, n_pl * 3 + 1))
        rest = list(np.linspace(z1, z0 + 360, 60)[1:-1])
        degs = zone + rest
    else:
        degs = list(np.linspace(0, 360, 72, endpoint=False))
        z0 = z1 = 0
    NC = len(degs)
    nexp = 2.6
    def sup(t):
        return math.copysign(abs(t) ** (2.0 / nexp), t)
    rows, uvs = [], []
    arc = np.array(degs + [degs[0] + 360]) 
    ucol = (arc - arc[0]) / 360.0
    flat_cols = set()
    for i, z in enumerate(zs):
        tt = d_top[i] / L_                                 # 0 at waist, 1 at hem
        flare = spec["flare"] * tt ** spec.get("fpow", 1.4)
        ease_ = spec.get("ease", 0.0) * _smooth01(tt * 5.0) * (1 - spec.get("ease_fade", 0.0) * _smooth01((tt - 0.15) / 0.55))   # ease relaxes below the hip: straight A-line, not a dome
        off = 0.011 + flare + ease_
        if spec.get("band"):                               # folded-over waistband roll + crease underneath
            dd = d_top[i]
            am_ = 1.0 if kind == "sarong" else 0.55
            if dd < 0.032:
                off += am_ * (0.006 + 0.012 * math.sin(math.pi * dd / 0.032))
            elif dd < 0.07:
                u_ = (dd - 0.032) / 0.038
                off += am_ * (0.006 * (1 - _smooth01(u_)) - 0.003 * math.sin(math.pi * u_))
        rx, cy, ry = prof[i]
        row, uvr = [], []
        for j, dg in enumerate(degs):
            th = math.radians(dg)
            xu, yu = sup(math.sin(th)), -sup(math.cos(th))
            extra = 0.0
            if n_pl and z0 - 1 <= ((dg + 180) % 360) - 180 <= z1 + 1:
                kcol = j                                    # zone columns come first in the list
                ph = (kcol % 3) / 3.0
                tri = 1 - abs(2 * ph - 1)                  # 0..1..0 fold profile
                grow = _smooth01(tt * 7.0)                 # pleats fan out from the tucked waist
                amp = 0.022 if kind == "saree" else 0.014
                bunch = (0.026 if kind == "saree" else 0.012) * _smooth01(tt * 10.0 + 0.2)
                edge = min(j, n_pl * 3 - j) / 3.0
                w = _smooth01(edge) if j <= n_pl * 3 else 0.0
                extra = (bunch + amp * tri * (0.4 + 0.6 * grow)) * w
                flat_cols.add(j)
            fo = 0.0
            if spec.get("folds"):                           # soft gravity folds: low waves that grow toward the hem, drifting slowly with height
                fa, fn = spec["folds"]
                fo = fa * _smooth01(tt * 2.2) * (0.5 + 0.5 * math.sin(fn * th + 1.4 * math.sin(2.6 * tt + 0.7) + 0.6))
            p = Vector((xu * (rx + off + fo + extra * abs(xu)), cy + yu * (ry + off + fo + extra * abs(yu)) , z))
            if n_pl and extra:
                p.y -= extra * 0.4
            p = _push(BV_FULL, p, 0.009)
            row.append(p)
            uvr.append((ucol[j], 1.0 - tt))
        rows.append(row); uvs.append(uvr)
    for r in uvs:
        r.append((1.0, r[0][1]))
    obj = _grid_mesh(CID + "_skirt", rows, uvs, True, flat_cols)
    # weights: waist -> pelvis, hip -> thighs (side by x), knee/hem -> calves, with wide smooth blends
    thigh_z = bone_world("thigh_l").z
    knee_z = bone_world("calf_l").z
    names = {n: obj.vertex_groups.new(name=n) if n not in obj.vertex_groups else obj.vertex_groups[n] for n in ("pelvis", "thigh_l", "thigh_r", "calf_l", "calf_r")}
    yc_ = bone_world("thigh_l").y
    for v in obj.data.vertices:
        x, z = v.co.x, v.co.z
        L = spec.get("wcap", 0.8) * _smooth01((waist_z - z) / (waist_z - thigh_z * 0.82 - 0.02 + 1e-6)) if z < waist_z else 0.0
        C_ = spec.get("ccap", 0.55) * _smooth01((knee_z + 0.10 - z) / 0.35)
        side_l = _smooth01((x + 0.09) / 0.18)                # 0 right .. 1 left, soft across the middle
        if spec.get("front") is not None:                   # back / sides follow the pelvis, only the front panel follows the legs (no balloon when seated)
            fr_ = spec["front"] + (1 - spec["front"]) * _smooth01((yc_ - v.co.y - 0.015) / 0.11)
            L *= fr_
        thigh = L * (1 - C_)
        calf = L * C_
        w = {"pelvis": 1 - L, "thigh_l": thigh * side_l, "thigh_r": thigh * (1 - side_l),
             "calf_l": calf * side_l, "calf_r": calf * (1 - side_l)}
        for n, val in w.items():
            if val > 1e-4:
                names[n].add([v.index], val, "REPLACE")
    # texture / material
    if kind == "saree":
        tx = tex_saree(spec["rgb"], spec["border"], spec["bw"], "skirt", cotton=spec.get("cotton", False))
    elif kind == "print":
        tx = tex_print(spec["rgb"], spec["ink"])
    elif kind == "sarong":
        tx = tex_sarong(spec["rgb"], spec["ink"])
    else:
        tx = tex_plain(spec["rgb"], spec.get("trim", False))
    S_ = tx.shape[0]
    if spec.get("band"):                                           # darker crease line under the waistband roll
        v0, v1 = 1 - 0.046 / L_, 1 - 0.030 / L_
        tx[int(v0 * S_):int(v1 * S_), :, :3] *= 0.78
    if n_pl and kind == "saree":                                   # fold shading across the pleat zone (u = degrees / 360)
        zf = (z1 - z0) / 360.0
        uu = (np.arange(S_) + 0.5) / S_
        fr_ = np.clip(uu / zf * n_pl, 0, n_pl)
        ph = fr_ - np.floor(fr_)
        shade = np.where(uu < zf, 0.76 + 0.24 * np.sin(np.pi * ph) ** 0.6, 1.0)
        vmask = np.clip(((np.arange(S_) + 0.5) / S_ - (1 - 0.08 / L_ * 1.0)) * -S_ / 12.0, 0, 1)   # 0 at the band, 1 below it
        tx[:, :, :3] *= (1 - vmask[:, None, None] * (1 - shade[None, :, None]))
    if spec.get("knot"):
        _sarong_knot(obj, top_z, rx0=prof[0])
    mat = make_mat(CID + "_skirt", image=np_to_img(tx, CID + "_skirt", False, jpeg=True), rough=0.55 if kind == "saree" and not spec.get("cotton") else 0.88,
                   spec=0.5 if kind == "saree" and not spec.get("cotton") else 0.2, double=True)
    return _finish(obj, mat, weights="custom")

def _arm_axis(side):
    a = bone_world("upperarm_" + side); b = bone_world("lowerarm_" + side)
    return a, b

def make_blouse(spec, waist_z):
    hem_z = waist_z + spec["hem"]
    sh_top = BV_FULL.ray_cast(Vector((0.10, 0.0, 2.5)), Vector((0, 0, -1)))[0].z
    armpit_z = bone_world("upperarm_l").z - 0.045
    neck_z = sh_top - 0.01
    NR, NC = 22, 72
    mesh_rows, uvs = [], []
    cy = 0.0
    hit = BV_FULL.ray_cast(Vector((0, -1, hem_z)), Vector((0, 1, 0)))
    box = slice_box(hem_z + 0.1)
    cy = (box[2] + box[3]) / 2
    def top_of(f_deg):                  # f: angle from front (0..180)
        f = f_deg
        z_front = neck_z - spec["neck"] - 0.025
        z_back = neck_z - 0.045
        z_side = armpit_z + 0.02
        if f <= 40:  return z_front + (neck_z - 0.015 - z_front) * _smooth01(f / 40.0)
        if f <= 82:  return neck_z - 0.015
        if f <= 108: return (neck_z - 0.015) + (z_side - (neck_z - 0.015)) * _smooth01((f - 82) / 26.0)
        if f <= 135: return z_side + (z_back - z_side) * _smooth01((f - 108) / 27.0)
        return z_back
    rows = []
    for i in range(NR):
        row = []
        rr = []
        for j in range(NC):
            deg = j * 360.0 / NC
            f = abs(((deg + 180) % 360) - 180)
            th = math.radians(deg)
            d = Vector((math.sin(th), -math.cos(th), 0))
            z = hem_z + (top_of(f) - hem_z) * (i / (NR - 1))
            o = Vector((0, cy, z))
            h = (BV_TORSO if z < armpit_z - 0.05 else BV_FULL).ray_cast(o, d, 0.5)
            rr.append((h[0] - o).length if h[0] is not None else 0.14)
        rr = np.array(rr)
        fr_ = np.array([abs(((j * 360.0 / NC + 180) % 360) - 180) for j in range(NC)])
        cl = np.array([max(rr[(j + k) % NC] for k in range(-3, 4)) if fr_[j] < 55 else rr[j] for j in range(NC)])   # close the cleavage dent (front only)
        rr = np.array([sum(cl[(j + k) % NC] for k in range(-2, 3)) / 5 for j in range(NC)])
        for j in range(NC):
            deg = j * 360.0 / NC
            f = abs(((deg + 180) % 360) - 180)
            th = math.radians(deg)
            d = Vector((math.sin(th), -math.cos(th), 0))
            top = top_of(f)
            z = hem_z + (top - hem_z) * (i / (NR - 1))
            # ray from the vertical axis, outwards; fallback to previous
            o = Vector((0, cy, z))
            r = rr[j]
            r += spec.get("ease", 0.0) * (1 - i / (NR - 1)) ** 1.5
            p = o + d * (r + 0.007)
            p = _push_h(BV_TORSO if z < armpit_z - 0.05 else BV_FULL, p, 0.006, z)
            row.append(p)
        rows.append(row)
    objs = []
    obj = _grid_mesh(CID + "_blouse", rows, [[(0.5, 0.6)] * NC for _ in range(NR)], True)
    # sleeves: short tubes around each upper arm
    bm = bmesh.new(); bm.from_mesh(obj.data)
    frac = spec["sleeve"]
    if frac > 0:
        for side in ("l", "r"):
            a, b = _arm_axis(side)
            ax = (b - a); L = ax.length; ax.normalize()
            ref = Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))
            e1 = ax.cross(ref).normalized(); e2 = ax.cross(e1).normalized()
            srows = []
            for i in range(10):
                s = -0.02 + (frac * L + 0.005) * i / 9
                c = a + ax * s
                row = []
                for j in range(28):
                    ang = j * 2 * math.pi / 28
                    d = e1 * math.cos(ang) + e2 * math.sin(ang)
                    h = BV_FULL.ray_cast(c, d, 0.3)
                    r = (h[0] - c).length if h[0] is not None else 0.05
                    p = c + d * (r + 0.008 + 0.004 * i / 9 + spec.get("sleeve_ease", 0.0) * i / 9)
                    p = _push(BV_FULL, p, 0.007)
                    p -= ax * (p - c).dot(ax)                    # keep every ring exactly in its plane (straight sleeve end)
                    row.append(p)
                srows.append(row)
            for ri, row in enumerate(srows):                 # even out each ring (radial max-then-average filter): straight, unragged sleeve edge
                cc = a + ax * (-0.02 + (frac * L + 0.005) * ri / 9)
                vs_ = [p - cc for p in row]; rs_ = [v.length for v in vs_]; n_ = len(rs_)
                mx = list(rs_)
                med = sorted(rs_)[n_ // 2]
                mx = [min(r_, med * 1.5) for r_ in mx]                  # clip rays that hit the torso instead of the arm
                for _ in range(3):
                    mx = [(mx[(j - 1) % n_] + 2 * mx[j] + mx[(j + 1) % n_]) / 4 for j in range(n_)]
                srows[ri] = [cc + vs_[j].normalized() * mx[j] for j in range(n_)]
            # hem band: small step + narrow raised band with a stitch line, rolled-in lip at the very end
            e_s = frac * L
            c9 = a + ax * (-0.02 + (frac * L + 0.005))
            dirs9 = [(p - c9).normalized() for p in srows[9]]; len9 = [(p - c9).length for p in srows[9]]
            ring_v = [0.6] * 10
            for (d_e, dr, vtex) in ((0.0125, 0.0035, 0.6), (0.0105, 0.0035, 0.18), (0.0085, 0.0035, 0.10), (0.0010, 0.0035, 0.06),
                                    (0.0, 0.0010, 0.03), (0.0, -0.0030, 0.03), (0.006, -0.0030, 0.03)):
                cx_ = a + ax * (e_s - d_e)
                srows.append([cx_ + dirs9[j] * (len9[j] + dr) for j in range(len(dirs9))])
                ring_v.append(vtex)
            vv = [[bm.verts.new(p) for p in r] for r in srows]
            uvl_ = bm.loops.layers.uv.verify()
            for i in range(len(srows) - 1):
                for j in range(28):
                    j2 = (j + 1) % 28
                    try:
                        f_ = bm.faces.new((vv[i][j], vv[i + 1][j] , vv[i + 1][j2], vv[i][j2]))
                    except ValueError:
                        continue
                    for lp, rr_ in zip(f_.loops, (i, i + 1, i + 1, i)):
                        lp[uvl_].uv = (0.5, ring_v[rr_])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(obj.data); bm.free()
    for p in obj.data.polygons:
        p.use_smooth = True
    mat = make_mat(CID + "_blouse", image=np_to_img(tex_hem(spec["rgb"]), CID + "_blouse", False, jpeg=True),
                   rough=0.7, spec=0.35, double=True)
    return _finish(obj, mat, weights="nearest")

def make_pallu_cloth(spec, waist_z):
    """Nivi drape: tucked at the right-front waist, diagonally across the chest, over the LEFT shoulder, hanging down
    the back to knee level.  A ribbon whose centre line is snapped onto an offset of the (arm-less) body surface."""
    sh = bone_world("upperarm_l"); 
    sh_top = BV_FULL.ray_cast(Vector((0.10, 0.0, 2.5)), Vector((0, 0, -1)))[0]
    knee_z = bone_world("calf_l").z + 0.03
    chest_z = (waist_z + sh_top.z) / 2 + 0.07
    anchors = []
    def fr(x, z):  return _front_ray(x, z)
    def bk(x, z):  return _back_ray(x, z)
    sk_top = waist_z + (WEAR["skirt"]["top"] if WEAR and "skirt" in WEAR else 0.0)
    anchors += [fr(-0.12, sk_top - 0.012), fr(-0.095, sk_top + 0.05), fr(-0.07, waist_z + 0.12), fr(-0.02, chest_z - 0.02), fr(0.06, chest_z + 0.07),
                fr(0.10, sh_top.z - 0.045)]
    anchors += [Vector((0.125, sh_top.y, sh_top.z + 0.012))]
    anchors += [bk(0.11, sh_top.z - 0.05), bk(0.10, chest_z), bk(0.09, waist_z + 0.02), bk(0.09, waist_z - 0.14), bk(0.09, (waist_z + knee_z) / 2), bk(0.09, knee_z)]
    anchors = [a for a in anchors if a is not None]
    # arc-length resample (catmull-ish: linear then light smoothing)
    pts = [Vector(a) for a in anchors]
    dense = []
    for a, b in zip(pts[:-1], pts[1:]):
        n = max(2, int((b - a).length / 0.012))
        for k in range(n):
            dense.append(a.lerp(b, k / n))
    dense.append(pts[-1])
    for _ in range(6):
        dense = [dense[0]] + [(dense[i - 1] + dense[i] * 2 + dense[i + 1]) * 0.25 for i in range(1, len(dense) - 1)] + [dense[-1]]
    NS = 70
    total = sum((dense[i + 1] - dense[i]).length for i in range(len(dense) - 1))
    cum = [0.0]
    for i in range(len(dense) - 1):
        cum.append(cum[-1] + (dense[i + 1] - dense[i]).length)
    cen = []
    for k in range(NS):
        t = cum[-1] * k / (NS - 1)
        i = max(1, next((m for m, c in enumerate(cum) if c >= t), len(cum) - 1))
        f = (t - cum[i - 1]) / max(cum[i] - cum[i - 1], 1e-9)
        cen.append(dense[i - 1].lerp(dense[i], f))
    NT = 25
    CUT_A, CUT_S, CUT_W = 0.035, 0.04, 0.07
    # surface the cloth lies on: body without arms + blouse + skirt (so it rides outside the skirt below the waist)
    bmu = bmesh.new(); bmu.from_mesh(base.data)
    bmu.verts.ensure_lookup_table()
    bmesh.ops.delete(bmu, geom=[bmu.verts[i] for i in np.nonzero(BARM)[0]], context="VERTS")
    for nm in ("_skirt", "_blouse"):
        o2 = bpy.data.objects.get(CID + nm)
        if o2:
            tmp = bmesh.new(); tmp.from_mesh(o2.data)
            if nm == "_blouse":                       # leave the sleeves out
                tmp.faces.ensure_lookup_table()
                bmesh.ops.delete(tmp, geom=[f for f in tmp.faces if abs(f.calc_center_median().x) > 0.16], context="FACES_ONLY")
            tmp.to_mesh(o2.data.copy()) if False else None
            m2 = bpy.data.meshes.new("tmpu"); tmp.to_mesh(m2); tmp.free()
            bmu.from_mesh(m2); bpy.data.meshes.remove(m2)
    bmesh.ops.triangulate(bmu, faces=bmu.faces[:])
    BV_U = BVHTree.FromBMesh(bmu); bmu.free()
    # outward direction along the path: front (-y) -> over the shoulder (+z) -> back (+y)
    s_sh = None
    zmax_i = max(range(NS), key=lambda i: cen[i].z)
    s_sh = zmax_i / (NS - 1)
    def out_dir(s):
        if s < s_sh - 0.07:   d = Vector((0, -1, 0.15))
        elif s > s_sh + 0.07: d = Vector((0, 1, 0.1))
        else:
            t = (s - (s_sh - 0.07)) / 0.14
            ang = math.pi * t                                   # sweep through straight up
            d = Vector((0, -math.cos(ang), math.sin(ang)))
        return d.normalized()
    rows, uvs = [], []
    offs = []
    for k, c in enumerate(cen):
        s = k / (NS - 1)
        tan = (cen[min(k + 1, NS - 1)] - cen[max(k - 1, 0)]).normalized()
        dout = out_dir(s)
        bino = tan.cross(dout).normalized()
        if bino.x < 0: bino = -bino                              # consistent column direction
        bh = Vector((1, 0, 0)); bh -= dout * bh.dot(dout)
        bino = bino.lerp(bh.normalized(), 1 - _smooth01(s / 0.13)).normalized()   # horizontal start edge along the waistband
        wf = spec.get("wscale", 1.0)
        if s > s_sh:
            width = (0.23 + 0.07 * _smooth01((s - s_sh) / 0.5)) * wf       # back panel: hangs fairly narrow, widens a little
        else:
            width = (0.23 - 0.02 * (s / max(s_sh, 1e-6))) * wf * (0.62 + 0.38 * _smooth01(s / 0.17))   # gathered at the tuck, opens up the chest
        width *= 1 - 0.38 * (1 - _smooth01(abs(s - s_sh) / 0.16))          # narrower over the shoulder (no wing past the shoulder tip)
        off = 0.019 - 0.004 * _smooth01((s - s_sh) / 0.15) + 0.007 * _smooth01((s - s_sh - 0.2) / 0.5)             # close to the body at the back (no boxy standoff)
        off += 0.007 * _smooth01((s - 0.10) / 0.10) * (1 - _smooth01((s - (s_sh - 0.13)) / 0.08))   # a little more air over the bust (blouse corners stay under the cloth)
        off = off * _smooth01(s / 0.07) + 0.002 * (1 - _smooth01(s / 0.07))  # starts tucked inside the skirt waistband roll
        offs.append(off if s > 0.05 else 0.0)
        row, uvr = [], []
        minx = min((c + bino * (-0.5) * width).x, (c + bino * 0.5 * width).x)
        xshift = max(0.0, 0.080 - minx) * (1 - _smooth01(abs(s - s_sh) / 0.14))   # slide the whole ribbon off the neck (no collapsed inner edge)
        for j in range(NT):
            tcol = j / (NT - 1)
            gath = 1 - _smooth01(s / 0.17)
            und = 0.004 * math.sin(tcol * math.pi * 6) * (0.3 + s) + 0.013 * gath * math.sin(tcol * math.pi * 2 * 5 + 0.6)   # gathered folds at the tuck
            p0 = c + bino * (tcol - 0.5) * width
            p0 += bino * (CUT_A * math.exp(-((s - (s_sh - CUT_S)) / CUT_W) ** 2) * (1 - tcol) ** 1.5)    # bite the neck-side corner: rounded turn instead of a corner
            p0.x += xshift
            h = BV_U.ray_cast(p0 + dout * 0.12, -dout, 0.24)
            if h[0] is not None:
                n = h[1] if h[1].dot(dout) > 0 else -h[1]
                p = h[0] + n * (off + und)
            else:
                p = _push_u(BV_U, p0, off)
            row.append(p)
            uvr.append((tcol, s))
        rows.append(row); uvs.append(uvr)
    for _ in range(14):                                      # relax the grid, then keep it out of the body again
        new = [[None] * NT for _ in range(NS)]
        for k in range(NS):
            for j in range(NT):
                nb = [rows[k][j], rows[k][j], rows[max(k - 1, 0)][j], rows[min(k + 1, NS - 1)][j],
                      rows[k][max(j - 1, 0)], rows[k][min(j + 1, NT - 1)]]
                m = sum(nb, Vector()) / len(nb)
                new[k][j] = _push_u(BV_U, m, offs[k] * 0.9)
                if k == 0:
                    new[k][j] = rows[k][j].lerp(new[k][j], 0.5)
        rows = new
    # round the inner (neck-side) edge: smooth the first columns along the ribbon around the shoulder, strongest at the edge itself
    k0, k1 = max(2, int((s_sh - 0.30) * NS)), min(NS - 3, int((s_sh + 0.20) * NS))
    for it in range(160):
        new = [list(r) for r in rows]
        for k in range(k0, k1 + 1):
            fall = _smooth01(min(k - k0, k1 - k) / 8.0)
            for j in range(0, 7):
                wj = (1.0 - j / 7.0) ** 0.7 * fall * 0.5
                m = (rows[k - 1][j] + rows[k + 1][j]) * 0.5
                p_ = rows[k][j].lerp(m, wj)
                new[k][j] = _push_u(BV_U, p_, offs[k] * 0.8)
        rows = new
    obj = _grid_mesh(CID + "_pallu", rows, uvs, False)
    if hair_kind == "hair" and "long" in hair_frag:           # long hair down the back lies on TOP of the pallu: lift hair verts out of the cloth
        bmp = bmesh.new(); bmp.from_mesh(obj.data); bmesh.ops.triangulate(bmp, faces=bmp.faces[:])
        BV_P = BVHTree.FromBMesh(bmp); bmp.free()
        nmov = 0
        for v in hair.data.vertices:
            p = v.co.copy()
            if p.y < sh_top.y - 0.01 or p.z > sh_top.z + 0.02:
                continue
            loc, n, _, d = BV_P.find_nearest(p, 0.07)
            if loc is None:
                continue
            if n.y < 0: n = -n
            if n.y < 0.4:
                continue
            side = (p - loc).dot(n)
            need = 0.012 - side
            if need > 0:
                v.co = p + n * need * _smooth01(1 - d / 0.07 + 0.0 if d > 0.02 else 1.0)
                nmov += 1
        log("hair verts lifted over pallu", nmov)
    tx = tex_saree(spec["rgb"], spec["border"], spec["bw"], "pallu", end=spec.get("end", True), cotton=spec.get("cotton", False))
    mat = make_mat(CID + "_pallu", image=np_to_img(tx, CID + "_pallu", False, jpeg=True), rough=0.55 if not spec.get("cotton") else 0.88,
                   spec=0.5 if not spec.get("cotton") else 0.2, double=True)
    _finish(obj, mat, weights="nearest")
    # --- shoulder weights: blend clavicle_l / upperarm_l lightly into the cloth over the left shoulder (spine elsewhere) ---
    armpit_z = bone_world("upperarm_l").z - 0.045
    arm_names = ("upperarm", "lowerarm", "hand", "thumb", "index", "middle", "ring", "pinky", "clavicle")
    for v in obj.data.vertices:
        x, z = v.co.x, v.co.z
        a_ = 0.45 * _smooth01((x - 0.06) / 0.09) * _smooth01((z - (armpit_z - 0.05)) / 0.15)
        c_ = 0.30 * _smooth01((x - 0.02) / 0.08) * _smooth01((z - (armpit_z - 0.03)) / 0.15)
        cur = {obj.vertex_groups[g.group].name: g.weight for g in v.groups}
        # the body's arm weights near the armpit would drag the whole back panel with the arm: fold them into spine_03,
        # then blend upperarm_l / clavicle_l back in only over the left shoulder
        new_w = {}
        for n_, w_ in cur.items():
            k_ = "spine_03" if any(t in n_ for t in arm_names) else n_
            new_w[k_] = new_w.get(k_, 0.0) + w_
        tot = sum(new_w.values()) or 1.0
        new_w = {k_: w_ / tot * (1 - a_ - c_) for k_, w_ in new_w.items()}
        new_w["upperarm_l"] = new_w.get("upperarm_l", 0.0) + a_
        new_w["clavicle_l"] = new_w.get("clavicle_l", 0.0) + c_
        for g in list(v.groups):
            obj.vertex_groups[g.group].remove([v.index])
        for n_, w_ in new_w.items():
            if w_ > 1e-4:
                obj.vertex_groups[n_].add([v.index], w_, "REPLACE")
    # --- keep blouse verts under the pallu: pull them below the cloth where they would poke through / touch it ---
    bl = bpy.data.objects.get(CID + "_blouse")
    if bl is not None:
        bmp = bmesh.new(); bmp.from_mesh(obj.data); bmesh.ops.triangulate(bmp, faces=bmp.faces[:])
        BV_P2 = BVHTree.FromBMesh(bmp)
        npoke0 = npoke1 = 0
        for v in bl.data.vertices:
            if abs(v.co.x) > 0.17:
                continue                                                  # sleeves
            loc, nrm, fi, d = BV_P2.find_nearest(v.co, 0.06)
            if loc is None:
                continue
            bl_loc, bl_n, _, _ = BV_FULL.find_nearest(loc)
            out_ = (loc - bl_loc)
            if out_.length < 1e-6:
                continue
            out_.normalize()
            side = (v.co - loc).dot(out_)
            if math.sqrt(max(d * d - side * side, 0.0)) > 0.014:
                continue                                                  # beside the cloth, not under it
            if side > -0.003:
                npoke0 += 1
            tgt = -0.009
            if side > tgt:
                v.co = v.co + out_ * (tgt - side)
                v.co = _push(BV_FULL, v.co, 0.003)
        log("blouse verts that poked/touched the pallu and were pulled under it:", npoke0)
        bmp.free()
    if os.environ.get("NOHIDE"):
        return obj
    hide_body_under_pallu(obj, rows, waist_z)
    if bl is not None:
        hide_body_under_pallu(obj, rows, waist_z, margin=0.03, target=bl)
    return obj

def hide_body_under_pallu(obj, grid, waist_z, margin=0.022, maxd=0.05, target=None):
    """Delete body verts (torso above the waist, no arms) that lie under the interior of the pallu, keeping `margin` m of cloth
    around them, so no skin can poke through the cloth when the torso / head / shoulder turns."""
    from mathutils import geometry
    bmp = bmesh.new(); bmp.from_mesh(obj.data); bmesh.ops.triangulate(bmp, faces=bmp.faces[:])
    bmp.faces.ensure_lookup_table()
    uvl = bmp.loops.layers.uv.active
    BV_P3 = BVHTree.FromBMesh(bmp)
    NS_, NT_ = len(grid), len(grid[0])
    wid = [max((grid[k][-1] - grid[k][0]).length, 1e-4) for k in range(NS_)]
    ln = [max((grid[min(k + 1, NS_ - 1)][NT_ // 2] - grid[max(k - 1, 0)][NT_ // 2]).length / (min(k + 1, NS_ - 1) - max(k - 1, 0)) * (NS_ - 1), 1e-4) for k in range(NS_)]
    kill = []
    tgt = target or base
    for v in tgt.data.vertices:
        if (target is None and BARM[v.index]) or v.co.z < waist_z or (target is not None and abs(v.co.x) > 0.17):
            continue
        loc, nrm, fi, d = BV_P3.find_nearest(v.co, maxd)
        if loc is None:
            continue
        f = bmp.faces[fi]
        a, b, c = [l.vert.co for l in f.loops]
        wb = geometry.barycentric_transform(loc, a, b, c, Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
        uvs_ = [l[uvl].uv for l in f.loops]
        tu = sum(wb[i] * uvs_[i][0] for i in range(3)); sv = sum(wb[i] * uvs_[i][1] for i in range(3))
        k = min(max(int(round(sv * (NS_ - 1))), 0), NS_ - 1)
        mt = margin / wid[k]; ms = margin / ln[k]
        if mt < tu < 1 - mt and ms < sv < 1 - ms:
            kill.append(v.index)
    bmp.free()
    log("verts of", tgt.name, "hidden under the pallu:", len(kill))
    bpy.context.view_layer.objects.active = tgt
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(tgt.data); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in kill], context="VERTS")
    bmesh.update_edit_mesh(tgt.data)
    bpy.ops.object.mode_set(mode="OBJECT")

WEAR = C.get("wear")
if WEAR:
    wz = C.get("waist_z") or nat_waist_z()
    log("natural waist z", round(wz, 3))
    if "skirt" in WEAR:
        make_skirt(WEAR["skirt"], wz)
    if "blouse" in WEAR:
        make_blouse(WEAR["blouse"], wz)
    if "pallu" in WEAR:
        make_pallu_cloth(WEAR["pallu"], wz)

# 8. keep only wanted face shape keys on every mesh --------------------------------------
all_meshes = [o for o in bpy.data.objects if o.type == "MESH"]
for o in all_meshes:
    sk = o.data.shape_keys
    if not sk:
        continue
    for kb in list(sk.key_blocks):
        if kb.name != "Basis" and kb.name not in KEEP_KEYS:
            o.shape_key_remove(kb)
    if len(o.data.shape_keys.key_blocks) <= 1:
        o.shape_key_clear()
    else:
        for kb in o.data.shape_keys.key_blocks:
            kb.value = 0.0

# 9. clean up and measure ---------------------------------------------------------------
for o in all_meshes:
    for p in o.data.polygons:
        p.use_smooth = True
    # remove custom MPFB vertex groups that no bone uses (keeps file small); keep deform groups only
    bone_names = set(b.name for b in rig.data.bones)
    for g in list(o.vertex_groups):
        if g.name not in bone_names:
            o.vertex_groups.remove(g)
    # drop all modifiers except Armature and Solidify; apply Solidify (only used for sleeves) first
    if o.modifiers.get("Solidify"):
        bpy.context.view_layer.objects.active = o
        if o.data.shape_keys:
            pass
        bpy.ops.object.modifier_apply(modifier="Solidify")
    for m in list(o.modifiers):
        if m.type != "ARMATURE":
            o.modifiers.remove(m)
    if not any(m.type == "ARMATURE" for m in o.modifiers):
        am = o.modifiers.new("Armature", "ARMATURE"); am.object = rig
    o.parent = rig
    # make sure each mesh is a child of the rig at world identity
rig.location = (0, 0, 0)

# final height and uniform correction scale (applied to everything) --------------------
dg = bpy.context.evaluated_depsgraph_get()
def mesh_bbox(obj):
    ev = obj.evaluated_get(dg); me = ev.to_mesh()
    zs = [(obj.matrix_world @ v.co).z for v in me.vertices]
    ev.to_mesh_clear()
    return min(zs), max(zs)
zmin, zmax = mesh_bbox(base)
body_h = zmax - zmin
log("body height before correction", round(body_h, 4))

# 10. export ----------------------------------------------------------------------------
bpy.ops.object.select_all(action="DESELECT")
export_objs = [rig] + [o for o in bpy.data.objects if o.type == "MESH"]
for o in export_objs:
    o.select_set(True)
bpy.context.view_layer.objects.active = rig

tri = 0
for o in bpy.data.objects:
    if o.type == "MESH":
        t = sum(len(p.vertices) - 2 for p in o.data.polygons)
        log("mesh", o.name, "verts", len(o.data.vertices), "tris", t, "keys", [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else [])
        tri += t
log("TOTAL tris", tri, "bones", len(rig.data.bones))

glb = os.path.join(OUTDIR, CID + ".glb")
bpy.ops.export_scene.gltf(
    filepath=glb, export_format="GLB", use_selection=True, export_yup=True,
    export_apply=False, export_skins=True, export_animations=False,
    export_morph=True, export_morph_normal=False, export_morph_tangent=False,
    export_materials="EXPORT", export_image_format="AUTO", export_jpeg_quality=85,
    export_tangents=False, export_normals=True, export_texcoords=True,
    export_all_influences=False, export_def_bones=False,
    export_extras=False, export_cameras=False, export_lights=False)
log("wrote", glb, os.path.getsize(glb) // 1024, "KB")
import shutil
if ALIAS_COPY:
    shutil.copyfile(glb, os.path.join(OUTDIR, ALIAS_COPY + ".glb"))
if CID == "W":
    shutil.copyfile(glb, os.path.join(OUTDIR, "W_home.glb"))
with open(os.path.join(CACHE, CID + ".json"), "w") as f:
    json.dump({"id": CID, "tris": tri, "bones": [b.name for b in rig.data.bones], "body_height": body_h}, f)
if KEEP_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(CACHE, CID + ".blend"))
