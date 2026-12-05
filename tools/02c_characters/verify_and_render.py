"""Load the exported GLBs in a fresh Blender, report bones / triangles / shape keys, render lineup.png.

  Blender -b --python verify_and_render.py
"""
import bpy, os, math, json
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("CHARDIR") or os.path.abspath(os.path.join(HERE, "..", "..", "02_previz_threejs", "public", "characters"))
IDS = os.environ.get("IDS", "M,M_home,F_day,F_night,F_saree,F_saree_gold,W,W_saree,P_saree,D,S").split(",")
YAWS = [float(y) for y in os.environ.get("YAWS", "0,40").split(",")]   # one row per yaw (deg)
CLOSE = float(os.environ.get("CLOSE", "0"))          # >0: camera height / framing for a torso close-up (m centre height)
SPACING = 1.1

bpy.ops.wm.read_factory_settings(use_empty=True)
report = {}
rigs = {}
for i, cid in enumerate(IDS):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, cid + ".glb"))
    new = [o for o in bpy.data.objects if o not in before]
    arm = [o for o in new if o.type == "ARMATURE"][0]
    meshes = [o for o in new if o.type == "MESH" and not o.name.startswith("Icosphere")]   # importer adds bone-shape helpers
    tris = 0
    keys = set()
    zmin, zmax = 1e9, -1e9
    dg = bpy.context.evaluated_depsgraph_get()
    for m in meshes:
        tris += sum(len(p.vertices) - 2 for p in m.data.polygons)
        if m.data.shape_keys:
            keys |= {k.name for k in m.data.shape_keys.key_blocks if k.name != "Basis"}
        ev = m.evaluated_get(dg); me = ev.to_mesh()
        zs = [(m.matrix_world @ v.co).z for v in me.vertices]
        ev.to_mesh_clear()
        zmin = min(zmin, min(zs)); zmax = max(zmax, max(zs))
    report[cid] = {
        "file_kb": os.path.getsize(os.path.join(OUT, cid + ".glb")) // 1024,
        "bones": len(arm.data.bones), "triangles": tris, "meshes": [m.name for m in meshes],
        "shape_keys": sorted(keys), "height_m_incl_hair": round(zmax - zmin, 3),
        "materials": sorted({s.material.name for m in meshes for s in m.material_slots if s.material}),
    }
    if cid == "M":
        report["bone_names"] = [b.name for b in arm.data.bones]
    arm.location.x = (i - (len(IDS) - 1) / 2) * SPACING
    rigs[cid] = arm
print("REPORT", json.dumps(report, indent=1))

sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.eevee.taa_render_samples = 32
PX = 340 if not CLOSE else 700
sc.render.resolution_x, sc.render.resolution_y = min(PX * len(IDS), 4000), 900 if not CLOSE else 1000
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.62, 0.62, 0.64, 1); bg.inputs[1].default_value = 1.0
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 70
FOV_W = SPACING * len(IDS) * 1.02
DIST = float(os.environ["DIST"]) if os.environ.get("DIST") else (max(9.0, FOV_W * 70 / 36) if not CLOSE else 3.2)
cam.location = (0, -DIST, 0.88 if not CLOSE else CLOSE); cam.rotation_euler = (math.radians(90), 0, 0)
for name, rot, e in (("key", (50, 0, 25), 3.0), ("fill", (60, 0, -120), 1.2)):
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN"))
    l.rotation_euler = [math.radians(a) for a in rot]; l.data.energy = e
    sc.collection.objects.link(l)

def render(path, yaw):
    for a in rigs.values():
        a.rotation_mode = 'XYZ'
        a.rotation_euler.z = math.radians(yaw)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

os.makedirs(os.path.join(HERE, "_cache"), exist_ok=True)
# glTF import faces characters toward -Y (Blender front view); +40 deg gives a three-quarter view
rows = []
for k, yaw in enumerate(YAWS):
    pth = os.path.join(HERE, "_cache", "row%d.png" % k)
    render(pth, yaw)
    im = bpy.data.images.load(pth)
    w_, h_ = im.size
    px = np.empty(w_ * h_ * 4, dtype=np.float32); im.pixels.foreach_get(px)
    rows.append(px.reshape(h_, w_, 4))
out = bpy.data.images.new("lineup", w_, h_ * len(rows), alpha=False)
# image pixel rows start at the bottom: the first render must go on top (= last in the array)
out.pixels.foreach_set(np.concatenate(rows[::-1], axis=0).ravel())
out.filepath_raw = os.path.join(OUT, os.environ.get("LINEUP", "wardrobe.png"))
out.file_format = "PNG"
out.save()
print("wrote", out.filepath_raw)
