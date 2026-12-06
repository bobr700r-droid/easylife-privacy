"""Společné pomocníky pro headless rendery vzorových webů Pastička a Odraz (Blender 5.x, Cycles).

Spouštět jen bez okna:  Blender -b --factory-startup -P shoe.py -- turntable lava OUT 1440 960 48 48 -28
                        Blender -b --factory-startup -P food.py -- beauty carbonara OUT.png 1600 1200 128
                        Blender -b --factory-startup -P food.py -- tray x OUT.png 2200 2200 96
                        Blender -b --factory-startup -P food.py -- ing tomato OUT.png 640 640 64
Podklady (CC0, Poly Haven) do ../assets: hdri/studio_small_09_2k.hdr, wood3/wood_table_001_{diff,nor_gl,rough}_2k.jpg
(licence: site/studio-next/ukazky/*/LICENSE-3d.txt). Webp: cwebp -q 80 -alpha_q 85 -resize 1200 0.
"""

import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, Euler

ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'
    p.refresh_devices()
    for d in p.devices:
        d.use = (d.type == 'METAL')
    sc.cycles.device = 'GPU'
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.max_bounces = 8
    sc.cycles.transparent_max_bounces = 8
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Punchy'
    except Exception:
        pass
    sc.unit_settings.scale_length = 1.0
    return sc


def world_hdri(strength=1.0, rot=0.0, name='studio_small_09_2k.hdr'):
    w = bpy.data.worlds.new('W')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(os.path.join(ASSETS, 'hdri', name))
    mp = nt.nodes.new('ShaderNodeMapping')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value[2] = rot
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])


def area_light(name, loc, target, size, power, color=(1, 1, 1), shape='RECTANGLE', size_y=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = power
    ld.color = color
    ld.shape = shape
    ld.size = size
    if size_y is not None:
        ld.size_y = size_y
    ob = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob


def camera(loc, target, lens=85, ortho=None, sensor=36):
    cd = bpy.data.cameras.new('Cam')
    cd.lens = lens
    cd.sensor_width = sensor
    if ortho:
        cd.type = 'ORTHO'
        cd.ortho_scale = ortho
    cd.clip_start = 0.01
    cd.clip_end = 100
    ob = bpy.data.objects.new('Cam', cd)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = ob
    return ob


def shadow_catcher(size=4, z=0.0):
    me = bpy.data.meshes.new('SC')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    bm.to_mesh(me)
    ob = bpy.data.objects.new('ShadowCatcher', me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location.z = z
    ob.is_shadow_catcher = True
    return ob


def obj_from_bm(bm, name, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if mat:
        me.materials.append(mat)
    return ob


def grid_mesh(name, pts, closed_u=False, closed_v=False, uvs=None, mat=None, smooth=True):
    """pts[i][j] -> Vector; i podél délky (v), j kolem průřezu (u)."""
    bm = bmesh.new()
    nv = len(pts)
    nu = len(pts[0])
    verts = [[bm.verts.new(p) for p in row] for row in pts]
    bm.verts.ensure_lookup_table()
    uv_layer = bm.loops.layers.uv.new('UVMap')
    faces = []
    iv = nv if closed_v else nv - 1
    iu = nu if closed_u else nu - 1
    for i in range(iv):
        for j in range(iu):
            i2 = (i + 1) % nv
            j2 = (j + 1) % nu
            q = (verts[i][j], verts[i][j2], verts[i2][j2], verts[i2][j])
            try:
                f = bm.faces.new(q)
            except ValueError:
                continue
            if uvs:
                ids = [(i, j), (i, j2), (i2, j2), (i2, j)]
                for lp, (a, b) in zip(f.loops, ids):
                    lp[uv_layer].uv = uvs[a][b]
            faces.append(((i, j), f))
    bm.normal_update()
    return bm, verts, faces


def add_mod(ob, kind, **kw):
    m = ob.modifiers.new(kind, kind)
    for k, v in kw.items():
        setattr(m, k, v)
    return m


def subsurf(ob, lv=2):
    return add_mod(ob, 'SUBSURF', levels=lv, render_levels=lv)


# ---------- materiály ----------

def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    return m, nt, bsdf


def setp(bsdf, **kw):
    alias = {
        'base': 'Base Color', 'rough': 'Roughness', 'metal': 'Metallic', 'spec': 'Specular IOR Level',
        'sss': 'Subsurface Weight', 'sss_radius': 'Subsurface Radius', 'sss_scale': 'Subsurface Scale',
        'coat': 'Coat Weight', 'coat_rough': 'Coat Roughness', 'sheen': 'Sheen Weight', 'sheen_rough': 'Sheen Roughness',
        'sheen_tint': 'Sheen Tint', 'trans': 'Transmission Weight', 'ior': 'IOR', 'alpha': 'Alpha',
    }
    for k, v in kw.items():
        key = alias.get(k, k)
        inp = bsdf.inputs[key]
        if isinstance(v, (tuple, list)) and len(v) == 3 and key in ('Base Color', 'Sheen Tint'):
            v = (*v, 1)
        inp.default_value = v


def node(nt, kind, loc=(0, 0), **kw):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in kw.items():
        if k in n.inputs and not hasattr(n, k):
            n.inputs[k].default_value = v
        else:
            try:
                setattr(n, k, v)
            except Exception:
                n.inputs[k].default_value = v
    return n


def link(nt, a, b):
    nt.links.new(a, b)


def ramp(nt, stops, loc=(0, 0)):
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.location = loc
    cr = r.color_ramp
    while len(cr.elements) > 1:
        cr.elements.remove(cr.elements[-1])
    cr.elements[0].position = stops[0][0]
    cr.elements[0].color = (*stops[0][1], 1)
    for pos, col in stops[1:]:
        e = cr.elements.new(pos)
        e.color = (*col, 1)
    return r


def bump_chain(nt, bsdf, height_socket, strength=0.3, distance=0.001):
    b = nt.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = strength
    b.inputs['Distance'].default_value = distance
    nt.links.new(height_socket, b.inputs['Height'])
    nt.links.new(b.outputs['Normal'], bsdf.inputs['Normal'])
    return b


def render(path, w, h, samples=None, pct=100):
    sc = bpy.context.scene
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = pct
    if samples:
        sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t
