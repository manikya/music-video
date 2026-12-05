"""Render turnaround / face / look shots for character sheets (run via character_sheets.sh).
  Blender -b --python character_sheets_render.py -- GLBNAME:MODE [...]     MODE = full | main | back   (main = full + face close-ups)
Output: _cache/sheets/<GLB>_<view>.png (transparent), _cache/sheets/<GLB>_face_<view>_<expr>.png, <GLB>.json (height, head z)."""
import bpy, os, sys, math, json
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, "..", "..", "02_previz_threejs", "public", "characters"))
OUT = os.path.join(HERE, "_cache", "sheets"); os.makedirs(OUT, exist_ok=True)
FULL_W, FULL_H, FACE = 700, 1200, 800
ORTHO = 2.0           # metres visible vertically in full-body shots => 600 px / m
ZC = 0.95             # camera centre height (floor at z=0 -> pixel row 1200*(1-(0+... )))
VIEWS = {"front": 0, "tq": 40, "side": 90, "back": 180, "backtq": 140, "backtq2": -140, "side2": -90}
EXPR = {"neutral": {}, "smile": {"mouthSmileLeft": .9, "mouthSmileRight": .9, "browInnerUp": .1, "eyeBlinkLeft": .15, "eyeBlinkRight": .15},
        "sad": {"browInnerUp": .9, "mouthFrownLeft": .8, "mouthFrownRight": .8, "browDownLeft": .15, "browDownRight": .15, "eyeBlinkLeft": .2, "eyeBlinkRight": .2}}

def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"; sc.eevee.taa_render_samples = 48
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.55, 0.55, 0.56, 1); bg.inputs[1].default_value = 0.9
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
    # studio rig attached to the camera so lighting follows the view (soft key left-high, fill right, rim from behind)
    for name, rot, e, ang in (("key", (55, 0, 35), 2.6, 25), ("fill", (70, 0, -50), 1.3, 40), ("rim", (60, 0, 180), 1.0, 20)):
        l = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN")); l.data.energy = e; l.data.angle = math.radians(ang)
        l.rotation_euler = [math.radians(a) for a in rot]; l.parent = cam
        sc.collection.objects.link(l)
    return sc, cam

def aim(cam, pos, target):
    cam.location = pos; cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()

def load(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + ".glb"))
    new = [o for o in bpy.data.objects if o not in before]
    arm = [o for o in new if o.type == "ARMATURE"][0]
    meshes = [o for o in new if o.type == "MESH"]
    for o in meshes:
        if o.name.startswith("Icosphere"): o.hide_render = True
    meshes = [o for o in meshes if not o.name.startswith("Icosphere")]
    dg = bpy.context.evaluated_depsgraph_get(); zmax = -9; zmin = 9
    for m in meshes:
        ev = m.evaluated_get(dg); me = ev.to_mesh()
        for v in me.vertices:
            z = (m.matrix_world @ v.co).z; zmax = max(zmax, z); zmin = min(zmin, z)
        ev.to_mesh_clear()
    return arm, meshes, zmin, zmax

def set_expr(meshes, ex):
    for m in meshes:
        if m.data.shape_keys:
            for k in m.data.shape_keys.key_blocks:
                if k.name != "Basis": k.value = ex.get(k.name, 0.0)

def turn_away(arm, ang):
    bpy.context.view_layer.update()
    pb = arm.pose.bones
    from mathutils import Matrix
    for n, f in (("neck_01", .5), ("head", .6)):
        b = pb[n]; M = b.matrix.copy(); t = M.translation.copy()
        b.matrix = Matrix.Translation(t) @ Matrix.Rotation(math.radians(ang * f), 4, "Z") @ Matrix.Translation(-t) @ M
        bpy.context.view_layer.update()

def run(spec):
    name, mode = spec.split(":")
    sc, cam = setup()
    arm, meshes, zmin, zmax = load(name)
    head_z = (arm.matrix_world @ arm.data.bones["head"].head_local).z
    info = {"zmin": zmin, "zmax": zmax, "head_z": head_z}
    json.dump(info, open(os.path.join(OUT, name + ".json"), "w"))
    print("INFO", name, info)
    cam.data.type = "ORTHO"; cam.data.ortho_scale = ORTHO
    sc.render.resolution_x, sc.render.resolution_y = FULL_W, FULL_H
    views = {"back": ["back", "backtq", "backtq2", "side2"], "main": ["front", "tq", "side", "back"], "full": ["front"]}[mode]
    for v in views:
        arm.rotation_mode = "XYZ"; arm.rotation_euler.z = math.radians(VIEWS[v])
        aim(cam, (0, -6, ZC), (0, 0, ZC))
        if v == "side2":      # faceless P: profile from behind, head and neck turned away from the camera
            turn_away(arm, float(os.environ.get("TURN", -75)))
        sc.render.filepath = os.path.join(OUT, "%s_%s.png" % (name, v)); bpy.ops.render.render(write_still=True)
    if mode == "main":
        scale = max((zmax - zmin) / 1.65, 0.8)
        fz = head_z + 0.055 * scale
        cam.data.type = "PERSP"; cam.data.lens = 105; cam.data.sensor_width = 36
        sc.render.resolution_x = sc.render.resolution_y = FACE
        D = 0.42 * 105 / 36 * 1.0 * (scale ** 0.5) * 3.2 / 1.0   # frame ~ 0.42*scale m across head + margin
        D = (0.37 * scale) * 105 / 36
        for v, yaw in (("front", 0), ("tq", 38)):
            arm.rotation_euler.z = math.radians(yaw)
            for en, ex in EXPR.items():
                set_expr(meshes, ex)
                aim(cam, (0, -D, fz), (0, 0, fz))
                sc.render.filepath = os.path.join(OUT, "%s_face_%s_%s.png" % (name, v, en)); bpy.ops.render.render(write_still=True)

if __name__ == "__main__":
    for s in sys.argv[sys.argv.index("--") + 1:]:
        run(s)
