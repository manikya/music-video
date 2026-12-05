# Stage 2b — relight and render previz scenes in Blender (EEVEE), headless.
#
#   Blender -b --factory-startup -P tools/02b_blender/render_hero.py -- <out_dir> <scene.json> [...]
#
# Each scene.json + .glb comes from the three.js previz (node tools/02_record.mjs --glb), so the
# blocking (sets, figures, props, camera) is exactly the previz. Blender adds what WebGL can't:
# a real sky + ambient from the shot's lighting preset, a soft sun/moon, volumetric fog,
# depth of field, ray-traced shadows/GI. Writes <out_dir>/renders/<id>_<tag>.png and
# <out_dir>/blend/<id>_<tag>.blend (open it to refine the frame by hand).
import bpy, json, math, os, sys
from mathutils import Vector

# ── tuning (one place) ────────────────────────────────────────────────────────
LIGHT_SCALE = 30.0    # three.js point-light candela -> Blender watts
SUN_SCALE = 1.6       # three.js directional intensity -> Blender sun strength
AMBIENT_SCALE = 0.8   # three.js hemisphere intensity -> world (non-camera rays) strength
FOG_SCALE = 12.0      # FogExp2 density d -> volume density ~ d*d*FOG_SCALE  (matches at ~10 m)
EXPOSURE_OFFSET = 0.0 # stops, added to log2(preset exposure)
SAMPLES = 64
SKY_SATURATION = 1.35

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, files = argv[0], argv[1:]
os.makedirs(os.path.join(OUT, 'renders'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'blend'), exist_ok=True)


def lin(hexstr):
    """'#rrggbb' sRGB -> linear RGB (what three.js Color.set does)."""
    h = hexstr.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return out


def yup(v):
    """three.js (Y up) -> Blender (Z up), same mapping as the glTF importer."""
    return Vector((v[0], -v[2], v[1]))


def sock(node, ident, out=False):
    for s in (node.outputs if out else node.inputs):
        if s.identifier == ident:
            return s
    raise KeyError(ident)


def build_world(p):
    w = bpy.data.worlds.new('PrevizWorld')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    N, L = nt.nodes, nt.links
    N.clear()

    def node(t, **kw):
        n = N.new(t)
        for k, v in kw.items():
            setattr(n, k, v)
        return n

    def math_(op, a=None, b=None, clamp=False):
        n = node('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    def mix(fac, a, b):
        n = node('ShaderNodeMix', data_type='RGBA')
        L.new(fac, sock(n, 'Factor_Float'))
        for ident, v in (('A_Color', a), ('B_Color', b)):
            if isinstance(v, list):
                sock(n, ident).default_value = (*v, 1)
            else:
                L.new(v, sock(n, ident))
        return sock(n, 'Result_Color', out=True)

    tc = node('ShaderNodeTexCoord')
    norm = node('ShaderNodeVectorMath', operation='NORMALIZE')
    L.new(tc.outputs['Generated'], norm.inputs[0])
    sep = node('ShaderNodeSeparateXYZ')
    L.new(norm.outputs[0], sep.inputs[0])
    z = sep.outputs['Z']

    zen, hor, gnd = (lin(c) for c in p['sky'])
    # sky seen by the camera: the same gradient as the previz sky shader
    up = math_('POWER', math_('MAXIMUM', z, 0.0), 0.55)
    dn = math_('POWER', math_('MULTIPLY', math_('MULTIPLY', z, -3.0), 1.0, clamp=True), 0.6)
    col_up = mix(up, hor, zen)
    col_dn = mix(dn, hor, gnd)
    sky = mix(math_('GREATER_THAN', z, 0.0), col_dn, col_up)
    if p.get('glow'):
        sd = yup(p['key'][2]).normalized()
        dot = node('ShaderNodeVectorMath', operation='DOT_PRODUCT')
        L.new(norm.outputs[0], dot.inputs[0])
        dot.inputs[1].default_value = sd
        g = math_('MULTIPLY', math_('POWER', math_('MAXIMUM', dot.outputs['Value'], 0.0), 6.0), p['glow'][1])
        # sky + glowColour * g  (sun/moon glow around the key direction, as in the previz)
        add = node('ShaderNodeMix', data_type='RGBA', blend_type='ADD')
        sock(add, 'Factor_Float').default_value = 1.0
        L.new(sky, sock(add, 'A_Color'))
        L.new(mix(math_('MINIMUM', g, 1.0), [0, 0, 0], lin(p['glow'][0])), sock(add, 'B_Color'))
        sky = sock(add, 'Result_Color', out=True)
    hsv = node('ShaderNodeHueSaturation')  # ACES 1.3 desaturates bright skies more than the previz did
    hsv.inputs['Saturation'].default_value = SKY_SATURATION
    L.new(sky, hsv.inputs['Color'])
    bg_sky = node('ShaderNodeBackground')
    L.new(hsv.outputs['Color'], bg_sky.inputs['Color'])

    # ambient for everything else: the hemisphere light (sky colour above, ground colour below)
    hs, hg, hi = lin(p['hemi'][0]), lin(p['hemi'][1]), p['hemi'][2]
    hz = math_('ADD', math_('MULTIPLY', z, 0.5), 0.5)
    bg_amb = node('ShaderNodeBackground')
    L.new(mix(hz, hg, hs), bg_amb.inputs['Color'])
    bg_amb.inputs['Strength'].default_value = hi * AMBIENT_SCALE

    lp = node('ShaderNodeLightPath')
    ms = node('ShaderNodeMixShader')
    L.new(lp.outputs['Is Camera Ray'], ms.inputs[0])
    L.new(bg_amb.outputs[0], ms.inputs[1])
    L.new(bg_sky.outputs[0], ms.inputs[2])
    out = node('ShaderNodeOutputWorld')
    L.new(ms.outputs[0], out.inputs['Surface'])



def setup_scene(meta):
    sc = bpy.context.scene
    p = meta['preset']
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = meta['width'], meta['height']
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    ee = sc.eevee
    ee.taa_render_samples = SAMPLES
    ee.use_raytracing = True
    ee.use_shadows = True
    ee.volumetric_end = 250
    ee.volumetric_tile_size = '4'
    ee.volumetric_samples = 64
    ee.use_volumetric_shadows = False  # an endless world fog would otherwise swallow the sun
    sc.view_settings.view_transform = 'ACES 1.3'  # same tone curve family as the previz (ACESFilmic)
    sc.view_settings.exposure = math.log2(max(p.get('exposure', 1), 0.01)) + EXPOSURE_OFFSET

    build_world(p)

    # fog: a volume box around the camera (EEVEE's world volume blacks everything out)
    if p.get('fog'):
        d = p['fog'][1]
        size = 120  # fog within 60 m of the camera only; the previz never fogs the sky either
        bpy.ops.mesh.primitive_cube_add(size=size, location=yup(meta['cam']['pos']))
        box = bpy.context.object
        box.name = 'Fog'
        mat = bpy.data.materials.new('Fog')
        mat.use_nodes = True
        mn = mat.node_tree
        for n in list(mn.nodes):
            if n.bl_idname != 'ShaderNodeOutputMaterial':
                mn.nodes.remove(n)
        vol = mn.nodes.new('ShaderNodeVolumePrincipled')
        vol.inputs['Color'].default_value = (*lin(p['fog'][0]), 1)
        vol.inputs['Density'].default_value = d * d * FOG_SCALE
        mn.links.new(vol.outputs[0], mn.nodes['Material Output'].inputs['Volume'])
        box.data.materials.append(mat)
        box.visible_shadow = False

    # imported lights: keep the practicals (lamps, lanterns, fill), scaled to Blender watts
    for ob in list(sc.objects):
        if ob.type == 'LIGHT':
            if ob.data.type == 'SUN':
                bpy.data.objects.remove(ob)
                continue
            ob.data.energy *= LIGHT_SCALE
            ob.data.shadow_soft_size = 0.06

    # sun / moon from the preset key light
    if p['key'][1] > 0:
        sd = bpy.data.lights.new('Key', 'SUN')
        sd.color = lin(p['key'][0])
        sd.energy = p['key'][1] * SUN_SCALE
        sd.angle = math.radians(1.2)
        so = bpy.data.objects.new('Key', sd)
        sc.collection.objects.link(so)
        so.rotation_euler = yup(p['key'][2]).normalized().to_track_quat('Z', 'Y').to_euler()

    # camera: the exported ShotCamera, vertical FOV kept exactly; DOF on the look-at point
    cam = next((o for o in sc.objects if o.type == 'CAMERA' and 'ShotCamera' in o.name), None) \
        or next(o for o in sc.objects if o.type == 'CAMERA')
    sc.camera = cam
    cd = cam.data
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_height = 18.6 if meta['aspect'] == '2.39' else 14.0
    cd.lens = (cd.sensor_height / 2) / math.tan(math.radians(meta['cam']['fov']) / 2)
    cd.clip_start, cd.clip_end = 0.05, 3000
    focus = (yup(meta['cam']['look']) - yup(meta['cam']['pos'])).length
    cd.dof.use_dof = focus < 60
    cd.dof.focus_distance = focus
    cd.dof.aperture_fstop = 2.0 if cd.lens >= 45 else 2.8
    return sc


for jf in files:
    meta = json.load(open(jf))
    name = f"{meta['id']}_{meta['tag']}"
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(jf), meta['glb']),
                              export_import_convert_lighting_mode='RAW')
    sc = setup_scene(meta)
    sc.render.filepath = os.path.join(OUT, 'renders', name + '.png')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'blend', name + '.blend'), compress=True)
    bpy.ops.render.render(write_still=True)
    print(f'RENDERED {name}', flush=True)
