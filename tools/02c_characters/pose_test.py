"""Posed close-ups of a GLB (rest, sit, headdown, lookback, armraise, reach, bend) -> _cache/<ID>_<POSE>.png (views side by side).
  ID=F_night POSE=sit Blender -b --python pose_test.py
env: CHARDIR (read GLBs from elsewhere), VIEWS=front,tq,side,back (az 0,40,90,180; or a number of degrees), Z (target height m), D (camera distance),
     EL (camera elevation deg), TX (target x offset, m; +x = character's left), ONLY (render only meshes whose name contains this), AMT (pose strength multiplier), SIDE=l|r for the arm poses, HIP/KNEE for sit."""
import bpy, os, math
import numpy as np
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("CHARDIR") or os.path.abspath(os.path.join(HERE, "..", "..", "02_previz_threejs", "public", "characters"))
CID = os.environ.get("ID", "F_night")
POSE = os.environ.get("POSE", "sit")
AMT = float(os.environ.get("AMT", 1.0))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, CID + ".glb"))
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
pb = arm.pose.bones
if os.environ.get("ONLY"):          # e.g. ONLY=long01 : hide every mesh whose name lacks this text (and add a wire-ish view)
    for o in bpy.data.objects:
        if o.type == "MESH" and os.environ["ONLY"] not in o.name:
            o.hide_render = True
def rot_about(p, ang, axis="X"):
    ax = axis if isinstance(axis, str) else Vector(axis)
    return Matrix.Translation(p) @ Matrix.Rotation(math.radians(ang), 4, ax) @ Matrix.Translation(-p)
def rot(name, ang, axis="X"):
    """rotate a pose bone about its head, axis in armature space (X right/left, Y front/back, Z up); parents first"""
    b = pb[name]; M = b.matrix.copy()
    b.matrix = rot_about(M.translation, ang, axis) @ M
    bpy.context.view_layer.update()
if POSE == "sit":
    for s in ("l", "r"):
        t = pb["thigh_" + s]; c = pb["calf_" + s]
        R1 = rot_about(t.bone.head_local, float(os.environ.get("HIP", -90)))
        t.matrix = R1 @ t.bone.matrix_local
        bpy.context.view_layer.update()
        Mc = R1 @ c.bone.matrix_local
        c.matrix = rot_about(Mc.translation, float(os.environ.get("KNEE", 90))) @ Mc
        bpy.context.view_layer.update()
elif POSE == "headdown":
    rot("spine_02", 8 * AMT); rot("spine_03", 12 * AMT); rot("neck_01", 22 * AMT); rot("head", 25 * AMT)
elif POSE == "lookback":
    rot("spine_02", 12 * AMT, "Z"); rot("spine_03", 18 * AMT, "Z"); rot("neck_01", 30 * AMT, "Z"); rot("head", 30 * AMT, "Z")   # +Z = turn to the character's left (looks over the pallu shoulder)
elif POSE == "lookback_r":
    rot("spine_02", -12 * AMT, "Z"); rot("spine_03", -18 * AMT, "Z"); rot("neck_01", -30 * AMT, "Z"); rot("head", -30 * AMT, "Z")
elif POSE == "armraise":        # shoulder abduction: left arm out/up, clavicle follows a little
    s = os.environ.get("SIDE", "l"); sg = 1 if s == "l" else -1
    rot("clavicle_" + s, -sg * 10 * AMT, "Y"); rot("upperarm_" + s, -sg * 45 * AMT, "Y")
elif POSE == "reach":           # reach forward and up
    s = os.environ.get("SIDE", "l")
    rot("clavicle_" + s, -8 * AMT, "X"); rot("upperarm_" + s, -85 * AMT, "X"); rot("lowerarm_" + s, -25 * AMT, "X")
elif POSE == "bend":
    rot("spine_01", 15 * AMT); rot("spine_02", 20 * AMT); rot("spine_03", 20 * AMT); rot("neck_01", 10 * AMT)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"; sc.eevee.taa_render_samples = 24
sc.render.resolution_x, sc.render.resolution_y = 600, 760
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.62, 0.64, 1)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 60
for name, rot_, e in (("key", (50, 0, 25), 3.0), ("fill", (60, 0, -120), 1.2)):
    l = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN")); l.rotation_euler = [math.radians(a) for a in rot_]; l.data.energy = e; sc.collection.objects.link(l)
def look(cam, pos, target):
    cam.location = pos; cam.rotation_euler = (target - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
AZ = {"front": 0, "tq": 40, "side": 90, "back": 180, "backtq": 140}
if POSE == "sit":
    views = [("side", (2.6, -0.3, 1.0), (0, -0.3, 0.8)), ("front_high", (0.9, -2.2, 1.9), (0, -0.4, 0.8)), ("back", (-0.5, 2.4, 1.3), (0, 0, 0.8))]
else:
    Z = float(os.environ.get("Z", 1.2)); D = float(os.environ.get("D", 2.2))
    views = []
    for v in os.environ.get("VIEWS", "front,tq,side,back").split(","):
        a = math.radians(AZ[v] if v in AZ else float(v))
        el = math.radians(float(os.environ.get("EL", 0)))
        tx = float(os.environ.get("TX", 0))
        views.append((v, (tx + D * math.cos(el) * math.sin(a), -D * math.cos(el) * math.cos(a), Z + D * math.sin(el)), (tx, 0, Z)))
rows = []
for k, (n, p, t) in enumerate(views):
    look(cam, p, Vector(t)); pth = os.path.join(HERE, "_cache", "p%d.png" % k); sc.render.filepath = pth
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(pth); w_, h_ = im.size
    px = np.empty(w_ * h_ * 4, dtype=np.float32); im.pixels.foreach_get(px); rows.append(px.reshape(h_, w_, 4))
out = bpy.data.images.new("o", w_ * len(rows), h_, alpha=False)
out.pixels.foreach_set(np.concatenate(rows, axis=1).ravel())
out.filepath_raw = os.path.join(HERE, "_cache", "sit.png" if POSE == "sit" else "%s_%s.png" % (CID, POSE)); out.file_format = "PNG"; out.save()
for k in range(len(rows)):
    os.remove(os.path.join(HERE, "_cache", "p%d.png" % k))
