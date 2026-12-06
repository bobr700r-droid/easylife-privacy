"""Jídla Pastičky modelovaná skriptem: talíře, carbonara, pizza, risotto, lasagne, tiramisù + suroviny."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
from common import *


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def link_obj(ob, coll=None):
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob


# ---------------- geometrie ----------------

def lathe(name, prof, segs=128, mat=None, rnoise=0.0, seed=0, close_center=True):
    """prof: [(r, z)] po obvodu průřezu; rotace kolem Z."""
    bm = bmesh.new()
    rings = []
    for k in range(segs):
        a = 2 * math.pi * k / segs
        rr = 1 + rnoise * noise.noise(Vector((math.cos(a) * 1.7 + seed, math.sin(a) * 1.7, seed * 0.37)))
        ring = []
        for r, z in prof:
            if r < 1e-6:
                ring.append(None)
            else:
                ring.append(bm.verts.new((r * rr * math.cos(a), r * rr * math.sin(a), z)))
        rings.append(ring)
    centers = {}
    for j, (r, z) in enumerate(prof):
        if r < 1e-6:
            centers[j] = bm.verts.new((0, 0, z))
    for k in range(segs):
        k2 = (k + 1) % segs
        for j in range(len(prof) - 1):
            a, b = rings[k][j], rings[k][j + 1]
            c, d = rings[k2][j + 1], rings[k2][j]
            if a is None:
                bm.faces.new((centers[j], b, c))
            elif b is None:
                bm.faces.new((a, centers[j + 1], d))
            else:
                bm.faces.new((a, b, c, d))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return obj_from_bm(bm, name, mat)


def disc(name, R, z_top, z_bot, mat, n=64, rnoise=0.0, seed=0, top_noise=0.0, top_scale=60, edge_drop=0.0):
    """Kotouč s rovnoměrnou mřížkou (bez hvězdicových artefaktů)."""
    bm = bmesh.new()
    res = bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=1.0)
    for v in bm.verts:
        x, y = v.co.x, v.co.y
        u, w = x * math.sqrt(max(0, 1 - y * y / 2)), y * math.sqrt(max(0, 1 - x * x / 2))
        a = math.atan2(w, u)
        rr = 1 + rnoise * noise.fractal(Vector((math.cos(a) * 1.6 + seed, math.sin(a) * 1.6, seed * 0.3)), 0.6, 2, 3)
        r = math.hypot(u, w)
        z = z_top
        if top_noise:
            z += top_noise * noise.fractal(Vector((u * top_scale * R + seed, w * top_scale * R, 0.7)), 0.6, 2, 3)
        z -= edge_drop * r ** 4
        v.co = Vector((u * R * rr, w * R * rr, z))
    top = bm.faces[:]
    ext = bmesh.ops.extrude_face_region(bm, geom=top)
    for e in ext['geom']:
        if isinstance(e, bmesh.types.BMVert):
            e.co.z = z_bot
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return obj_from_bm(bm, name, mat)


def uv_sphere_bm(bm, center, radii, nu=12, nv=8, rot=None, jitter=0.0, seed=0):
    verts = []
    top = bm.verts.new(center + (rot or Matrix()).to_3x3() @ Vector((0, 0, radii[2])))
    bot = bm.verts.new(center + (rot or Matrix()).to_3x3() @ Vector((0, 0, -radii[2])))
    R = (rot or Matrix()).to_3x3()
    rings = []
    for i in range(1, nv):
        th = math.pi * i / nv
        ring = []
        for j in range(nu):
            ph = 2 * math.pi * j / nu
            v = Vector((math.sin(th) * math.cos(ph) * radii[0], math.sin(th) * math.sin(ph) * radii[1], math.cos(th) * radii[2]))
            if jitter:
                v *= 1 + jitter * noise.noise(v * 300 + Vector((seed, seed * 0.3, 0)))
            ring.append(bm.verts.new(center + R @ v))
        rings.append(ring)
    for j in range(nu):
        j2 = (j + 1) % nu
        bm.faces.new((top, rings[0][j], rings[0][j2]))
        bm.faces.new((bot, rings[-1][j2], rings[-1][j]))
        for i in range(len(rings) - 1):
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][j2], rings[i][j2]))


def rounded_box_bm(bm, center, size, rot=None):
    m = bmesh.ops.create_cube(bm, size=1.0)
    vs = m['verts']
    R = (rot or Matrix()).to_3x3()
    for v in vs:
        v.co = center + R @ Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    return vs


def displace(ob, scale, strength, seed=0, octaves=3, axis=None, mask=None):
    me = ob.data
    for v in me.vertices:
        p = v.co * scale + Vector((seed * 1.31, seed * 0.77, seed * 0.19))
        n = noise.fractal(p, 0.6, 2.0, octaves) if octaves > 1 else noise.noise(p)
        f = strength * n
        if mask:
            f *= mask(v.co)
        v.co += (Vector(axis) if axis else v.normal) * f


def bvh_of(obs):
    dg = bpy.context.evaluated_depsgraph_get()
    verts, polys = [], []
    for ob in obs:
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        mw = ob.matrix_world
        base = len(verts)
        verts += [mw @ v.co for v in me.vertices]
        polys += [[base + i for i in p.vertices] for p in me.polygons]
        ev.to_mesh_clear()
    return BVHTree.FromPolygons(verts, polys)


def drop(bvh, x, y, ztop=0.5):
    hit = bvh.ray_cast(Vector((x, y, ztop)), Vector((0, 0, -1)))
    if hit[0] is None:
        return None, None
    return hit[0], hit[1]


def leaf_mesh(name, length, width, mat, fold=0.25, curl=0.15, seed=0, serr=0.0, tip=1.0, res=(22, 12)):
    """List: u podél žilky 0..1, v napříč -1..1; obrys ovální se špičkou."""
    nu, nv = res
    rows, uvs = [], []
    rnd = random.Random(seed)
    for i in range(nu + 1):
        u = i / nu
        # šířka listu: ovál se špičkou
        w = width * (math.sin(math.pi * min(1, u ** 0.85)) ** 0.9) * (1 - 0.15 * u)
        if serr:
            w *= 1 + serr * math.sin(u * 60 + seed)
        row, ur = [], []
        for j in range(nv + 1):
            v = -1 + 2 * j / nv
            x = u * length
            y = v * w / 2
            z = fold * width * abs(v) ** 1.6 * 0.5 + curl * length * (u - 0.4) ** 2 - 0.05 * length * (u ** 3)
            z += 0.0015 * noise.noise(Vector((u * 4 + seed, v * 3, 0.3)))
            row.append(Vector((x, y, z)))
            ur.append((u, (v + 1) / 2))
        rows.append(row)
        uvs.append(ur)
    bm, _, _ = grid_mesh(name, rows, uvs=uvs)
    ob = obj_from_bm(bm, name, mat)
    add_mod(ob, 'SOLIDIFY', thickness=0.0004, offset=0)
    subsurf(ob, 1)
    return ob


def curve_obj(name, splines, radius, mat, res=3, smooth=0):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    for pts in splines:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts):
            if len(q) == 4:
                p.co = (q[0], q[1], q[2], 1)
                p.radius = q[3]
            else:
                p.co = (*q, 1)
    ob = bpy.data.objects.new(name, cu)
    link_obj(ob)
    cu.materials.append(mat)
    if smooth:
        add_mod(ob, 'SMOOTH', factor=0.6, iterations=smooth)
    return ob


# ---------------- materiály ----------------

def m_ceramic(name, col, rough=0.12, speck=False, coat=0.4, spec=0.5):
    m, nt, b = new_mat(name)
    setp(b, base=col, rough=rough, coat=coat, coat_rough=0.05, spec=spec)
    tc = node(nt, 'ShaderNodeTexCoord')
    if speck:
        v = node(nt, 'ShaderNodeTexVoronoi', feature='F1'); v.inputs['Scale'].default_value = 420
        link(nt, tc.outputs['Object'], v.inputs['Vector'])
        r = ramp(nt, [(0.0, tuple(c * 0.35 for c in col)), (0.06, col), (1.0, col)])
        link(nt, v.outputs['Distance'], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; nz.inputs['Detail'].default_value = 3
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    bump_chain(nt, b, nz.outputs['Fac'], 0.04, 0.001)
    return m


def m_food(name, cols, rough=0.4, sss=0.3, sss_rad=(1, 0.5, 0.25), sss_scale=0.004, coat=0.0, scale=80, bump=0.2,
           bump_scale=None, detail=6, kind='noise', coords='Object'):
    """cols: [(pozice, barva)] pro rampu podle šumu."""
    m, nt, b = new_mat(name)
    setp(b, rough=rough, sss=sss, sss_scale=sss_scale)
    b.inputs['Subsurface Radius'].default_value = sss_rad
    if coat:
        setp(b, coat=coat, coat_rough=0.12)
    tc = node(nt, 'ShaderNodeTexCoord')
    if kind == 'noise':
        t = node(nt, 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail
        t.inputs['Roughness'].default_value = 0.6
    else:
        t = node(nt, 'ShaderNodeTexVoronoi', feature='F1'); t.inputs['Scale'].default_value = scale
    link(nt, tc.outputs[coords], t.inputs['Vector'])
    fac = t.outputs['Fac'] if kind == 'noise' else t.outputs['Distance']
    r = ramp(nt, cols)
    link(nt, fac, r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    if bump:
        t2 = node(nt, 'ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = bump_scale or scale * 3; t2.inputs['Detail'].default_value = 8
        link(nt, tc.outputs[coords], t2.inputs['Vector'])
        bump_chain(nt, b, t2.outputs['Fac'], bump, 0.001)
    return m, nt, b


def m_crust():
    m, nt, b = new_mat('Crust')
    setp(b, rough=0.62, sss=0.15, sss_scale=0.004)
    tc = node(nt, 'ShaderNodeTexCoord')
    sep = node(nt, 'ShaderNodeSeparateXYZ'); link(nt, tc.outputs['Object'], sep.inputs[0])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 35; nz.inputs['Detail'].default_value = 8
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    base = ramp(nt, [(0.3, srgb('#A85A1E')), (0.5, srgb('#CF8A40')), (0.7, srgb('#E5B06A'))])
    link(nt, nz.outputs['Fac'], base.inputs['Fac'])
    # leopardí skvrny – spálené bublinky nahoře na okraji
    v = node(nt, 'ShaderNodeTexVoronoi', feature='F1'); v.inputs['Scale'].default_value = 70; v.inputs['Randomness'].default_value = 1
    link(nt, tc.outputs['Object'], v.inputs['Vector'])
    sp = node(nt, 'ShaderNodeMapRange'); sp.inputs['From Min'].default_value = 0.22; sp.inputs['From Max'].default_value = 0.07
    link(nt, v.outputs['Distance'], sp.inputs['Value'])
    hz = node(nt, 'ShaderNodeMapRange'); hz.inputs['From Min'].default_value = 0.014; hz.inputs['From Max'].default_value = 0.024
    link(nt, sep.outputs['Z'], hz.inputs['Value'])
    rnd = node(nt, 'ShaderNodeTexNoise'); rnd.inputs['Scale'].default_value = 22
    link(nt, tc.outputs['Object'], rnd.inputs['Vector'])
    rm = node(nt, 'ShaderNodeMapRange'); rm.inputs['From Min'].default_value = 0.4; rm.inputs['From Max'].default_value = 0.55
    link(nt, rnd.outputs['Fac'], rm.inputs['Value'])
    m1 = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); link(nt, sp.outputs['Result'], m1.inputs[0]); link(nt, hz.outputs['Result'], m1.inputs[1])
    m2 = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); link(nt, m1.outputs[0], m2.inputs[0]); link(nt, rm.outputs['Result'], m2.inputs[1])
    mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs['B'].default_value = (*srgb('#2A160C'), 1)
    link(nt, m2.outputs[0], mx.inputs['Factor']); link(nt, base.outputs['Color'], mx.inputs['A'])
    # mouka dole
    fl = node(nt, 'ShaderNodeMapRange'); fl.inputs['From Min'].default_value = 0.006; fl.inputs['From Max'].default_value = 0.0
    link(nt, sep.outputs['Z'], fl.inputs['Value'])
    mx2 = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx2.inputs['B'].default_value = (*srgb('#F1E4CC'), 1)
    link(nt, fl.outputs['Result'], mx2.inputs['Factor']); link(nt, mx.outputs['Result'], mx2.inputs['A'])
    link(nt, mx2.outputs['Result'], b.inputs['Base Color'])
    bn = node(nt, 'ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 400; bn.inputs['Detail'].default_value = 6
    link(nt, tc.outputs['Object'], bn.inputs['Vector'])
    ad = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); ad.inputs[1].default_value = -0.5
    link(nt, m2.outputs[0], ad.inputs[0]); link(nt, bn.outputs['Fac'], ad.inputs[2])
    bump_chain(nt, b, ad.outputs[0], 0.35, 0.001)
    return m


def m_leaf(name, col_a, col_b, sss=0.35):
    m, nt, b = new_mat(name)
    setp(b, rough=0.32, sss=sss, sss_scale=0.002, coat=0.25)
    b.inputs['Subsurface Radius'].default_value = (0.4, 1.0, 0.2)
    tc = node(nt, 'ShaderNodeTexCoord')
    sep = node(nt, 'ShaderNodeSeparateXYZ'); link(nt, tc.outputs['UV'], sep.inputs[0])
    # hlavní žilka + boční žilky
    vy = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); vy.inputs[1].default_value = 0.5
    link(nt, sep.outputs['Y'], vy.inputs[0])
    ab = node(nt, 'ShaderNodeMath', operation='ABSOLUTE'); link(nt, vy.outputs[0], ab.inputs[0])
    mid = node(nt, 'ShaderNodeMapRange'); mid.inputs['From Min'].default_value = 0.035; mid.inputs['From Max'].default_value = 0.0
    link(nt, ab.outputs[0], mid.inputs['Value'])
    diag = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); diag.inputs[1].default_value = 1.6
    link(nt, ab.outputs[0], diag.inputs[0]); link(nt, sep.outputs['X'], diag.inputs[2])
    sn = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); sn.inputs[1].default_value = 7 * 2 * math.pi
    link(nt, diag.outputs[0], sn.inputs[0])
    s2 = node(nt, 'ShaderNodeMath', operation='COSINE'); link(nt, sn.outputs[0], s2.inputs[0])
    side = node(nt, 'ShaderNodeMapRange'); side.inputs['From Min'].default_value = 0.93; side.inputs['From Max'].default_value = 1.0
    link(nt, s2.outputs[0], side.inputs['Value'])
    veins = node(nt, 'ShaderNodeMath', operation='MAXIMUM'); link(nt, mid.outputs['Result'], veins.inputs[0]); link(nt, side.outputs['Result'], veins.inputs[1])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 120
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r = ramp(nt, [(0.3, col_a), (0.7, col_b)])
    link(nt, nz.outputs['Fac'], r.inputs['Fac'])
    mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs['B'].default_value = (*tuple(min(1, c * 1.6 + 0.02) for c in col_b), 1)
    vv = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); vv.inputs[1].default_value = 0.5
    link(nt, veins.outputs[0], vv.inputs[0])
    link(nt, vv.outputs[0], mx.inputs['Factor']); link(nt, r.outputs['Color'], mx.inputs['A'])
    link(nt, mx.outputs['Result'], b.inputs['Base Color'])
    inv = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1
    link(nt, veins.outputs[0], inv.inputs[1])
    bump_chain(nt, b, inv.outputs[0], 0.5, 0.0006)
    return m


# ---------------- nádobí ----------------

def plate_flat(name, R=0.135, mat=None, well=0.6):
    rw = R * well
    prof = [(0, 0.0072), (rw * 0.5, 0.0071), (rw, 0.0074), (rw + (R - rw) * 0.25, 0.0098), (rw + (R - rw) * 0.6, 0.0145),
            (R - 0.006, 0.0178), (R - 0.0015, 0.0188), (R, 0.0178), (R - 0.0006, 0.0162), (R - 0.005, 0.0148),
            (rw + (R - rw) * 0.6, 0.0105), (rw + (R - rw) * 0.2, 0.0058), (rw * 0.86, 0.0042), (rw * 0.8, 0.0), (rw * 0.74, 0.0),
            (rw * 0.7, 0.0032), (0, 0.0034)]
    ob = lathe(name, prof, 160, mat)
    subsurf(ob, 2)
    return ob, 0.0072


def bowl_wide(name, R=0.135, mat=None, depth=0.032, well=0.62):
    rw = R * well
    prof = [(0, 0.006), (rw * 0.55, 0.0065), (rw * 0.85, 0.011), (rw, 0.022), (rw + 0.006, 0.0305), (rw + 0.014, 0.034),
            (R - 0.008, 0.0375), (R - 0.0015, 0.0392), (R, 0.0382), (R - 0.0008, 0.0365), (R - 0.006, 0.0352),
            (rw + 0.014, 0.0305), (rw + 0.004, 0.025), (rw * 0.95, 0.012), (rw * 0.75, 0.0042), (rw * 0.7, 0.0), (rw * 0.62, 0.0),
            (rw * 0.58, 0.0028), (0, 0.003)]
    ob = lathe(name, prof, 160, mat)
    subsurf(ob, 2)
    return ob, 0.006


def tray(name, R=0.48, mat=None):
    prof = [(0, 0.032), (R - 0.03, 0.032), (R - 0.012, 0.0335), (R - 0.003, 0.03), (R, 0.022), (R - 0.001, 0.008),
            (R - 0.006, 0.0), (0, 0.0)]
    ob = lathe(name, prof, 256, mat)
    subsurf(ob, 2)
    return ob


def m_wood():
    m, nt, b = new_mat('Walnut')
    d = os.path.join(ASSETS, 'wood3')
    tc = node(nt, 'ShaderNodeTexCoord')
    mp = node(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.8, 0.8, 0.8)
    link(nt, tc.outputs['Object'], mp.inputs['Vector'])

    def img(fn, nonc=False):
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(os.path.join(d, fn))
        t.projection = 'BOX'
        t.projection_blend = 0.2
        if nonc:
            t.image.colorspace_settings.name = 'Non-Color'
        link(nt, mp.outputs['Vector'], t.inputs['Vector'])
        return t
    col = img('wood_table_001_diff_2k.jpg')
    rg = img('wood_table_001_rough_2k.jpg', True)
    nm = img('wood_table_001_nor_gl_2k.jpg', True)
    hsv = node(nt, 'ShaderNodeHueSaturation'); hsv.inputs['Value'].default_value = 1.0; hsv.inputs['Saturation'].default_value = 0.95
    link(nt, col.outputs['Color'], hsv.inputs['Color'])
    link(nt, hsv.outputs['Color'], b.inputs['Base Color'])
    mr = node(nt, 'ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.35; mr.inputs['To Max'].default_value = 0.7
    link(nt, rg.outputs['Color'], mr.inputs['Value']); link(nt, mr.outputs['Result'], b.inputs['Roughness'])
    nmap = node(nt, 'ShaderNodeNormalMap'); nmap.inputs['Strength'].default_value = 0.6
    link(nt, nm.outputs['Color'], nmap.inputs['Color']); link(nt, nmap.outputs['Normal'], b.inputs['Normal'])
    setp(b, coat=0.08, coat_rough=0.3)
    return m


def scatter_bits(name, bvh, n, center, radius, rsize, mat, seed=0, zoff=0.0, shape=(1, 1, 1), nu=6, nv=4, jitter=0.4,
                 accept=None, flat=False):
    rnd = random.Random(seed)
    bm = bmesh.new()
    cnt = 0
    tries = 0
    while cnt < n and tries < n * 30:
        tries += 1
        a = rnd.random() * 2 * math.pi
        r = radius * math.sqrt(rnd.random())
        x, y = center[0] + r * math.cos(a), center[1] + r * math.sin(a)
        p, nrm = drop(bvh, x, y)
        if p is None:
            continue
        if accept and not accept(p, nrm):
            continue
        s = rnd.uniform(*rsize)
        rot = Euler((rnd.random() * 6.3, rnd.random() * 6.3, rnd.random() * 6.3)).to_matrix().to_4x4()
        if flat:
            rot = nrm.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Euler((0, 0, rnd.random() * 6.3)).to_matrix().to_4x4()
        uv_sphere_bm(bm, p + nrm * (zoff + s * shape[2] * 0.3), (s * shape[0], s * shape[1], s * shape[2]), nu, nv, rot, jitter, seed + cnt)
        cnt += 1
    ob = obj_from_bm(bm, name, mat)
    return ob


# ======================= JÍDLA =======================

def carbonara(cx=0.0, cy=0.0, seed=1):
    rnd = random.Random(seed)
    objs = []
    bowl, zs = bowl_wide('CarbBowl', 0.135, m_ceramic('CarbCer', srgb('#F4F1EA')))
    objs.append(bowl)
    # omáčka na dně
    sauce = lathe('CarbSauce', [(0, zs + 0.0025), (0.05, zs + 0.0022), (0.068, zs + 0.0012), (0.072, zs + 0.0002), (0.0, zs + 0.0002)], 96,
                  m_food('CarbSauceM', [(0.2, srgb('#E8B84A')), (0.8, srgb('#F3D27A'))], rough=0.18, sss=0.4, coat=0.6, scale=30, bump=0.05)[0],
                  rnoise=0.12, seed=3)
    subsurf(sauce, 1)
    objs.append(sauce)
    # hnízdo špaget
    R, H = 0.066, 0.044
    z_base = zs + 0.001

    def dome(r):
        return H * max(0.0, 1 - (r / R) ** 2.2) ** 0.75

    def rdome(z):
        return R * max(0.0, 1 - (max(z, 0) / H) ** (1 / 0.75)) ** (1 / 2.2)

    splines = []
    for i in range(300):
        depth = rnd.random() ** 1.8
        z_mid = H * rnd.uniform(0.0, 0.95)
        turns = rnd.uniform(0.7, 1.4)
        th0 = rnd.random() * 2 * math.pi
        tilt = (rnd.uniform(0.004, 0.014) if rnd.random() < 0.65 else rnd.uniform(0.018, 0.032)) * (1 - z_mid / H * 0.5)
        ph0 = rnd.random() * 6.28
        dz = rnd.uniform(-0.008, 0.008)
        npts = int(70 * turns) + 10
        pts = []
        for k in range(npts):
            s = k / (npts - 1)
            th = th0 + s * turns * 2 * math.pi
            z = z_mid + dz * (s - 0.5) * 2 + tilt * math.sin(th - ph0) + 0.002 * noise.noise(Vector((th * 0.7, i * 0.37, 1.3)))
            z = min(max(0.0012, z), H * 0.995)
            lump = 1 + 0.09 * noise.noise(Vector((math.cos(th) * 1.3, math.sin(th) * 1.3, z * 40)))
            rr = rdome(z) * lump * (1 - 0.25 * depth) - 0.0011 + 0.0025 * noise.noise(Vector((th * 0.8, i * 0.37, s * 3)))
            rr = max(0.0015, rr)
            pts.append((cx + rr * math.cos(th), cy + rr * math.sin(th), z_base + z))
        splines.append(pts)
    # volné konce visící z hnízda na talíř
    for i in range(14):
        th = rnd.random() * 2 * math.pi
        pts = []
        for k in range(30):
            s = k / 29
            rr = R * (0.75 + 0.5 * s)
            z = dome(min(rr, R * 0.99)) * (1 - s) + 0.0012
            th2 = th + 0.5 * s * rnd.choice((-1, 1))
            pts.append((cx + rr * math.cos(th2), cy + rr * math.sin(th2), z_base + max(0.0012, z)))
        splines.append(pts)
    # vršek – stočený vír
    for i in range(16):
        pts = []
        r0 = rnd.uniform(0.0005, 0.007)
        th0 = rnd.random() * 6.28
        for k in range(50):
            s = k / 49
            th = th0 + s * 2.4 * math.pi
            rr = r0 + 0.006 * s
            pts.append((cx + rr * math.cos(th), cy + rr * math.sin(th), z_base + H * 0.99 - 0.004 * s + 0.0015 * i / 10))
        splines.append(pts)
    pasta_m, nt, b = m_food('Spaghetti', [(0.25, srgb('#E3A532')), (0.75, srgb('#F4CB5C'))], rough=0.24, sss=0.4,
                            sss_rad=(1.0, 0.7, 0.35), sss_scale=0.003, coat=0.55, scale=40, bump=0.08)
    nest = curve_obj('Spaghetti', splines, 0.00095, pasta_m, res=3)
    objs.append(nest)
    bpy.context.view_layer.update()
    bvh = bvh_of([nest, sauce])
    # guanciale
    g_m, nt, b = new_mat('Guanciale')
    setp(b, rough=0.3, sss=0.35, sss_scale=0.002, coat=0.5)
    tc = node(nt, 'ShaderNodeTexCoord')
    wv = node(nt, 'ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 2.2; wv.inputs['Detail'].default_value = 3; link(nt, tc.outputs['Generated'], wv.inputs['Vector'])
    r = ramp(nt, [(0.32, srgb('#7A2C14')), (0.42, srgb('#B5582A')), (0.52, srgb('#E0A866')), (0.7, srgb('#EFCB93'))])
    link(nt, wv.outputs['Fac'], r.inputs['Fac'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; link(nt, tc.outputs['Generated'], nz.inputs['Vector'])
    crisp = ramp(nt, [(0.4, (1, 1, 1)), (0.7, srgb('#B86A35'))])
    link(nt, nz.outputs['Fac'], crisp.inputs['Fac'])
    mul = node(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mul.inputs['Factor'].default_value = 0.6
    link(nt, r.outputs['Color'], mul.inputs['A']); link(nt, crisp.outputs['Color'], mul.inputs['B'])
    link(nt, mul.outputs['Result'], b.inputs['Base Color'])
    bn = node(nt, 'ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 25; bn.inputs['Detail'].default_value = 8
    link(nt, tc.outputs['Generated'], bn.inputs['Vector']); bump_chain(nt, b, bn.outputs['Fac'], 0.4, 0.001)
    k = 0
    for i in range(60):
        if k >= 14:
            break
        a = rnd.random() * 6.28
        rr = R * (0.15 + 0.7 * rnd.random() ** 0.8)
        x, y = cx + rr * math.cos(a), cy + rr * math.sin(a)
        p, n = drop(bvh, x, y)
        if p is None:
            continue
        bm = bmesh.new()
        sz = (rnd.uniform(0.008, 0.011), rnd.uniform(0.006, 0.008), rnd.uniform(0.0045, 0.006))
        rounded_box_bm(bm, Vector((0, 0, 0)), sz)
        g = obj_from_bm(bm, 'Guanciale%d' % k, g_m)
        add_mod(g, 'BEVEL', width=0.0012, segments=3)
        subsurf(g, 2)
        g.location = p + n * 0.002
        g.rotation_euler = (rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), rnd.random() * 6.28)
        objs.append(g)
        k += 1
    # pecorino a pepř
    pec_m = m_food('Pecorino', [(0.3, srgb('#EAD7A8')), (0.8, srgb('#F6E8C4'))], rough=0.55, sss=0.3, scale=200, bump=0.3)[0]
    objs.append(scatter_bits('Pecorino', bvh, 380, (cx, cy), R * 0.9, (0.0003, 0.0008), pec_m, seed=5, shape=(1.4, 1, 0.6)))
    pep_m = m_food('Pepper', [(0.3, srgb('#140E0B')), (0.8, srgb('#3A2A20'))], rough=0.7, sss=0.0, scale=300, bump=0.6)[0]
    objs.append(scatter_bits('Pepper', bvh, 300, (cx, cy), R * 1.15, (0.00028, 0.0006), pep_m, seed=9, jitter=0.6))
    for o in objs:
        o.location.x += cx if o.name.startswith(('CarbBowl', 'CarbSauce')) else 0
        o.location.y += cy if o.name.startswith(('CarbBowl', 'CarbSauce')) else 0
    return objs


def basil_leaf(name, seed=0, length=0.045, mat=None):
    ob = leaf_mesh(name, length, length * 0.58, mat, fold=0.32, curl=0.12, seed=seed)
    return ob


def pizza(cx=0.0, cy=0.0, seed=2):
    rnd = random.Random(seed)
    objs = []
    plate, zs = plate_flat('PizzaPlate', 0.16, m_ceramic('PizzaCer', srgb('#F3F0EA')), well=0.72)
    objs.append(plate)
    R = 0.142
    prof = [(0, 0.004), (R * 0.78, 0.0045), (R * 0.83, 0.0075), (R * 0.88, 0.0165), (R * 0.93, 0.0215), (R * 0.97, 0.0195),
            (R, 0.0125), (R + 0.0015, 0.005), (R - 0.002, 0.0), (0, 0.0)]
    base = lathe('PizzaBase', prof, 200, m_crust(), rnoise=0.035, seed=seed)
    bpy.context.view_layer.update()
    # nepravidelný nafouklý okraj
    me = base.data
    for v in me.vertices:
        r = Vector((v.co.x, v.co.y)).length
        if r > R * 0.8 and v.co.z > 0.005:
            a = math.atan2(v.co.y, v.co.x)
            f = noise.fractal(Vector((math.cos(a) * 3, math.sin(a) * 3, seed)), 0.6, 2.0, 4)
            g = noise.noise(Vector((v.co.x * 90, v.co.y * 90, 1.7)))
            v.co.z *= 1 + 0.28 * f + 0.08 * g
    subsurf(base, 2)
    base.location = (0, 0, zs)
    objs.append(base)
    # rajčata
    tom_m, nt, b = new_mat('Tomato')
    setp(b, rough=0.36, sss=0.0, coat=0.12, spec=0.35)
    tc = node(nt, 'ShaderNodeTexCoord')
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 45; nz.inputs['Detail'].default_value = 8
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r = ramp(nt, [(0.3, srgb('#9A1002')), (0.5, srgb('#C81A04')), (0.68, srgb('#DC300C')), (0.8, srgb('#C43C12'))])
    link(nt, nz.outputs['Fac'], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bn = node(nt, 'ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 140; bn.inputs['Detail'].default_value = 6
    link(nt, tc.outputs['Object'], bn.inputs['Vector']); bump_chain(nt, b, bn.outputs['Fac'], 0.35, 0.001)
    sauce = disc('PizzaSauce', R * 0.815, 0.0068, 0.0042, tom_m, n=96, rnoise=0.05, seed=seed + 4, top_noise=0.0006, top_scale=40, edge_drop=0.0022)
    subsurf(sauce, 1)
    sauce.location = (0, 0, zs)
    objs.append(sauce)
    # mozzarella
    moz_m, nt, b = new_mat('Mozzarella')
    setp(b, rough=0.22, sss=0.6, sss_scale=0.004, coat=0.4)
    b.inputs['Subsurface Radius'].default_value = (1, 0.9, 0.7)
    tc = node(nt, 'ShaderNodeTexCoord')
    v = node(nt, 'ShaderNodeTexVoronoi', feature='F1'); v.inputs['Scale'].default_value = 160
    link(nt, tc.outputs['Object'], v.inputs['Vector'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r = ramp(nt, [(0.0, srgb('#A8692E')), (0.12, srgb('#D9B07A')), (0.3, srgb('#F3E6CC')), (1.0, srgb('#FBF5E6'))])
    mm = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); link(nt, v.outputs['Distance'], mm.inputs[0])
    nz2 = node(nt, 'ShaderNodeMapRange'); nz2.inputs['To Min'].default_value = 6; nz2.inputs['To Max'].default_value = 1
    link(nt, nz.outputs['Fac'], nz2.inputs['Value']); link(nt, nz2.outputs['Result'], mm.inputs[1])
    link(nt, mm.outputs[0], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bn = node(nt, 'ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 90
    link(nt, tc.outputs['Object'], bn.inputs['Vector']); bump_chain(nt, b, bn.outputs['Fac'], 0.25, 0.001)
    spots = [(0.0, 0.0), (0.06, 0.03), (-0.05, 0.055), (-0.065, -0.03), (0.02, -0.07), (0.075, -0.045), (-0.01, 0.085), (0.085, 0.045)]
    for i, (x, y) in enumerate(spots):
        s = rnd.uniform(0.017, 0.026)
        mo = disc('Moz%d' % i, s, 0.0042, 0.0, moz_m, n=24, rnoise=0.22, seed=i * 3.1, edge_drop=0.0034)
        me = mo.data
        for vv in me.vertices:
            vv.co.z += 0.0007 * noise.noise(Vector((vv.co.x * 90, vv.co.y * 90, i)))
        subsurf(mo, 2)
        mo.location = (x + rnd.uniform(-0.008, 0.008), y + rnd.uniform(-0.008, 0.008), zs + 0.0058)
        mo.rotation_euler.z = rnd.random() * 6.28
        mo.scale = (1, rnd.uniform(0.7, 1.0), 1)
        objs.append(mo)
    # bazalka
    bm_ = m_leaf('Basil', srgb('#1F5A16'), srgb('#3D8A22'))
    leaves = [(0.03, 0.01, 0.4), (-0.03, 0.025, 2.1), (-0.015, -0.045, 4.2), (0.05, -0.02, 5.5), (0.005, 0.055, 1.2)]
    for i, (x, y, a) in enumerate(leaves):
        lf = basil_leaf('BasilP%d' % i, seed=i + 10, length=rnd.uniform(0.038, 0.05), mat=bm_)
        lf.location = (x, y, zs + 0.0085)
        lf.rotation_euler = (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), a)
        objs.append(lf)
    # kapky oleje
    oil_m, nt, b = new_mat('Oil')
    setp(b, base=srgb('#C9A227'), rough=0.03, trans=0.7, ior=1.47, coat=1.0)
    for i in range(9):
        a = rnd.random() * 6.28
        rr = rnd.uniform(0.02, 0.1)
        s = rnd.uniform(0.003, 0.007)
        o = lathe('Oil%d' % i, [(0, 0.0008), (s * 0.7, 0.0007), (s, 0.0), (0, 0.0)], 24, oil_m, rnoise=0.2, seed=i)
        subsurf(o, 1)
        o.location = (rr * math.cos(a), rr * math.sin(a), zs + 0.0062)
        objs.append(o)
    for o in objs:
        o.location.x += cx; o.location.y += cy
    return objs


def risotto(cx=0.0, cy=0.0, seed=3):
    rnd = random.Random(seed)
    objs = []
    bowl, zs = bowl_wide('RisBowl', 0.13, m_ceramic('RisCer', srgb('#E4DCCB'), rough=0.35, speck=True), depth=0.03, well=0.66)
    objs.append(bowl)
    R = 0.07
    cream_m = m_food('RisCream', [(0.3, srgb('#C99E55')), (0.7, srgb('#DDBB78'))], rough=0.22, sss=0.45, coat=0.5, scale=30, bump=0.08)[0]
    base = disc('RisBase', R * 1.04, zs + 0.016, zs + 0.0006, cream_m, n=48, rnoise=0.08, seed=seed, top_noise=0.0015, top_scale=30, edge_drop=0.0145)
    subsurf(base, 2)
    objs.append(base)
    bpy.context.view_layer.update()
    bvh = bvh_of([base])
    rice_m = m_food('Rice', [(0.3, srgb('#D9BC80')), (0.7, srgb('#EAD3A0'))], rough=0.2, sss=0.6, sss_rad=(1, 0.9, 0.7), sss_scale=0.002,
                    coat=0.6, scale=900, bump=0.05)[0]
    bm = bmesh.new()
    cnt = 0
    for t in range(9000):
        if cnt >= 2300:
            break
        a = rnd.random() * 6.28
        rr = R * 1.02 * math.sqrt(rnd.random())
        x, y = rr * math.cos(a), rr * math.sin(a)
        p, n = drop(bvh, x, y)
        if p is None:
            continue
        p = p - n * rnd.uniform(0.0008, 0.0019) + Vector((0, 0, 0.0004 * rnd.random()))
        q = n.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Euler((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.3, 0.3), rnd.random() * 6.28)).to_matrix().to_4x4()
        q = q @ Euler((0, math.pi / 2, 0)).to_matrix().to_4x4()
        uv_sphere_bm(bm, p, (0.0024, 0.0024, 0.0033 * rnd.uniform(0.85, 1.1)), 8, 6, q, 0.06, cnt)
        cnt += 1
    rice = obj_from_bm(bm, 'Rice', rice_m)
    subsurf(rice, 1)
    objs.append(rice)
    # hříbky – plátky
    mush_m, nt, b = new_mat('Porcini')
    setp(b, rough=0.35, sss=0.3, sss_scale=0.002, coat=0.35)
    tc = node(nt, 'ShaderNodeTexCoord')
    sep = node(nt, 'ShaderNodeSeparateXYZ'); link(nt, tc.outputs['Generated'], sep.inputs[0])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 8; link(nt, tc.outputs['Generated'], nz.inputs['Vector'])
    gr = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); gr.inputs[1].default_value = 0.25
    link(nt, nz.outputs['Fac'], gr.inputs[0]); link(nt, sep.outputs['Y'], gr.inputs[2])
    r = ramp(nt, [(0.0, srgb('#C9A271')), (0.5, srgb('#DCC09A')), (0.7, srgb('#B07A40')), (0.8, srgb('#6B3A1C')), (1.0, srgb('#4A2612'))])
    link(nt, gr.outputs[0], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bn = node(nt, 'ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 40; bn.inputs['Detail'].default_value = 8
    link(nt, tc.outputs['Generated'], bn.inputs['Vector']); bump_chain(nt, b, bn.outputs['Fac'], 0.3, 0.001)

    def mushroom_slice(name, s):
        pts = []
        for k in range(40):
            t = k / 39 * math.pi
            pts.append((0.018 * s * math.cos(t), 0.010 * s + 0.012 * s * math.sin(t)))
        pts += [(-0.007 * s, 0.009 * s), (-0.0085 * s, -0.012 * s), (-0.006 * s, -0.016 * s), (0.006 * s, -0.016 * s), (0.0085 * s, -0.012 * s), (0.007 * s, 0.009 * s)]
        bm = bmesh.new()
        vs = [bm.verts.new((x, y, 0)) for x, y in pts]
        f = bm.faces.new(vs)
        ext = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in ext['geom']:
            if isinstance(v, bmesh.types.BMVert):
                v.co.z += 0.0026
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        ob = obj_from_bm(bm, name, mush_m)
        add_mod(ob, 'BEVEL', width=0.0011, segments=3, limit_method='NONE')
        add_mod(ob, 'TRIANGULATE')
        subsurf(ob, 1)
        return ob
    spots = [(0.012, 0.01, 0.3), (-0.025, 0.02, 2.0), (-0.01, -0.03, 4.0), (0.035, -0.012, 5.2), (0.0, 0.04, 1.4), (-0.042, -0.006, 3.1), (0.028, 0.035, 0.9)]
    for i, (x, y, a) in enumerate(spots):
        s = rnd.uniform(0.85, 1.15)
        ms = mushroom_slice('Porc%d' % i, s)
        p, n = drop(bvh, x, y)
        ms.location = p + Vector((0, 0, 0.0016))
        ms.rotation_euler = (rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25), a)
        objs.append(ms)
    # parmazánové hobliny
    par_m = m_food('Parm', [(0.3, srgb('#EFD9A0')), (0.8, srgb('#F7E9C2'))], rough=0.45, sss=0.5, sss_scale=0.002, scale=150, bump=0.5)[0]
    for i in range(6):
        rows = []
        w, l = rnd.uniform(0.010, 0.015), rnd.uniform(0.018, 0.026)
        for a_ in range(9):
            u = a_ / 8
            row = []
            for b_ in range(5):
                v = b_ / 4 - 0.5
                ww = w * (0.6 + 0.4 * math.sin(math.pi * u)) * (1 + 0.15 * noise.noise(Vector((u * 5, i, 0))))
                row.append(Vector((u * l, v * ww, 0.006 * (u - 0.5) ** 2 + 0.002 * math.sin(math.pi * u))))
            rows.append(row)
        bm2, _, _ = grid_mesh('Par%d' % i, rows)
        po = obj_from_bm(bm2, 'Par%d' % i, par_m)
        add_mod(po, 'SOLIDIFY', thickness=0.0007)
        subsurf(po, 1)
        a = rnd.random() * 6.28; rr = rnd.uniform(0.01, 0.045)
        p, n = drop(bvh, rr * math.cos(a), rr * math.sin(a))
        po.location = p + Vector((0, 0, 0.0035))
        po.rotation_euler = (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.random() * 6.28)
        objs.append(po)
    # petržel
    par_g = m_leaf('Parsley', srgb('#1E5016'), srgb('#3F8A24'), sss=0.3)
    bm = bmesh.new()
    for i in range(90):
        a = rnd.random() * 6.28; rr = R * 1.05 * math.sqrt(rnd.random())
        p, n = drop(bvh, rr * math.cos(a), rr * math.sin(a))
        if p is None:
            continue
        rot = Euler((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.random() * 6.28)).to_matrix().to_4x4()
        uv_sphere_bm(bm, p + Vector((0, 0, 0.0018)), (rnd.uniform(0.0012, 0.0022), rnd.uniform(0.0009, 0.0016), 0.00025), 6, 4, rot, 0.3, i)
    pg = obj_from_bm(bm, 'ParsleyBits', par_g)
    objs.append(pg)
    for i in range(3):
        lf = leaf_mesh('ParsleyLeaf%d' % i, 0.016, 0.014, par_g, fold=0.3, curl=0.2, seed=i, serr=0.25)
        a = rnd.random() * 6.28
        p, n = drop(bvh, 0.02 * math.cos(a), 0.02 * math.sin(a))
        lf.location = p + Vector((0, 0, 0.004))
        lf.rotation_euler.z = rnd.random() * 6.28
        objs.append(lf)
    pep_m = m_food('Pepper2', [(0.3, srgb('#140E0B')), (0.8, srgb('#3A2A20'))], rough=0.7, sss=0.0, scale=300, bump=0.6)[0]
    objs.append(scatter_bits('Pepper2', bvh, 80, (0, 0), R, (0.0003, 0.0006), pep_m, seed=11))
    for o in objs:
        o.location.x += cx; o.location.y += cy
    return objs


def lasagne(cx=0.0, cy=0.0, seed=4):
    rnd = random.Random(seed)
    objs = []
    plate, zs = plate_flat('LasPlate', 0.135, m_ceramic('LasCer', srgb('#F4F1EA')), well=0.66)
    objs.append(plate)
    LX, LY = 0.092, 0.072
    sheet_m = m_food('LasSheet', [(0.3, srgb('#E7B864')), (0.7, srgb('#F2CF85'))], rough=0.3, sss=0.5, coat=0.4, scale=60, bump=0.1)[0]
    rag_m, nt, b = m_food('Ragu', [(0.25, srgb('#4A1206')), (0.45, srgb('#7A200C')), (0.6, srgb('#9A3214')), (0.8, srgb('#6B2A12'))],
                          rough=0.32, sss=0.2, coat=0.45, scale=180, bump=0.6, bump_scale=260)
    bech_m = m_food('Bechamel', [(0.3, srgb('#EBDDBD')), (0.7, srgb('#F6EDD6'))], rough=0.3, sss=0.5, coat=0.3, scale=80, bump=0.1)[0]
    top_m, nt, b = new_mat('LasTop')
    setp(b, rough=0.33, sss=0.3, sss_scale=0.002, coat=0.5)
    tc = node(nt, 'ShaderNodeTexCoord')
    v = node(nt, 'ShaderNodeTexVoronoi', feature='F1'); v.inputs['Scale'].default_value = 220
    link(nt, tc.outputs['Object'], v.inputs['Vector'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 50; nz.inputs['Detail'].default_value = 6
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    mm = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); mm.inputs[1].default_value = 0.25
    link(nt, v.outputs['Distance'], mm.inputs[0]); link(nt, nz.outputs['Fac'], mm.inputs[2])
    r = ramp(nt, [(0.45, srgb('#3E1808')), (0.55, srgb('#7E3C12')), (0.63, srgb('#B56A22')), (0.72, srgb('#D69440')), (0.85, srgb('#E5B262'))])
    link(nt, mm.outputs[0], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bump_chain(nt, b, mm.outputs[0], 0.5, 0.0015)

    def slab(name, z0, z1, mat, grow=0.0, sag=0.0, rough_amp=0.0008, sd=0, top_amp=0.0):
        bm = bmesh.new()
        nx, ny, nz_ = 36, 28, 6
        rows = []
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=14, use_grid_fill=True)
        for vv in bm.verts:
            x, y, z = vv.co
            X = x * (LX + grow); Y = y * (LY + grow)
            Z = z0 + (z + 0.5) * (z1 - z0)
            edge = max(abs(x), abs(y)) * 2
            X += rough_amp * noise.noise(Vector((x * 9 + sd, y * 9, z * 4)))
            Y += rough_amp * noise.noise(Vector((x * 9, y * 9 + sd, z * 4 + 3)))
            Z += rough_amp * 0.6 * noise.noise(Vector((x * 7 + sd * 2, y * 7, 1)))
            if z > 0.4 and top_amp:
                Z += top_amp * noise.fractal(Vector((x * 8 + sd, y * 8, 2)), 0.6, 2, 3)
            Z -= sag * edge ** 3
            vv.co = Vector((X, Y, Z))
        ob = obj_from_bm(bm, name, mat)
        add_mod(ob, 'BEVEL', width=0.0015, segments=2)
        subsurf(ob, 2)
        return ob
    z = zs + 0.0006
    layers = []
    for i in range(4):
        layers.append(('Sheet%d' % i, z, z + 0.0022, sheet_m, 0.0055, 0.0045, 0.0009))
        z += 0.0022
        layers.append(('Ragu%d' % i, z, z + 0.0068, rag_m, 0.0012, 0.0, 0.0034))
        z += 0.0068
        layers.append(('Bech%d' % i, z, z + 0.0022, bech_m, -0.0008, 0.0, 0.0012))
        z += 0.0022
    layers.append(('SheetTop', z, z + 0.0022, sheet_m, 0.003, 0.001, 0.0006))
    z += 0.0022
    for k, (nm, a, b_, m, g, sg, ra) in enumerate(layers):
        objs.append(slab(nm, a, b_, m, g, sg, ra, sd=k * 1.7))
    objs.append(slab('LasTop', z - 0.0005, z + 0.0045, top_m, 0.003, 0.002, 0.0014, sd=40, top_amp=0.0024))
    ztop = z + 0.004
    # ragù na talíři
    pud = lathe('RaguPool', [(0, zs + 0.0018), (0.022, zs + 0.0015), (0.03, zs + 0.0005), (0.0, zs + 0.0003)], 64, rag_m, rnoise=0.35, seed=7)
    subsurf(pud, 2)
    pud.location = (0.052, -0.045, 0)
    pud.scale = (1.4, 0.8, 1)
    objs.append(pud)
    # bazalka nahoře
    bm_ = m_leaf('BasilL', srgb('#1F5A16'), srgb('#3D8A22'))
    for i, (x, y, a, l) in enumerate([(-0.01, 0.0, 0.6, 0.04), (0.004, 0.008, 2.3, 0.034), (-0.004, -0.012, 4.4, 0.03)]):
        lf = basil_leaf('BasilLas%d' % i, seed=i + 30, length=l, mat=bm_)
        lf.location = (x, y, ztop + 0.002 + i * 0.0012)
        lf.rotation_euler = (0.0, -0.15, a)
        objs.append(lf)
    bpy.context.view_layer.update()
    bvh = bvh_of([o for o in objs if o.name == 'LasTop'])
    par_m = m_food('ParmDust', [(0.3, srgb('#F2E2B4')), (0.8, srgb('#FBF1D6'))], rough=0.6, sss=0.2, scale=200, bump=0.2)[0]
    objs.append(scatter_bits('ParmDust', bvh, 60, (0, 0), 0.045, (0.0003, 0.0006), par_m, seed=13))
    for o in objs:
        o.location.x += cx; o.location.y += cy
    return objs


def tiramisu(cx=0.0, cy=0.0, seed=5):
    rnd = random.Random(seed)
    objs = []
    plate, zs = plate_flat('TiraPlate', 0.12, m_ceramic('TiraCer', srgb('#1E1D21'), rough=0.38, speck=True, coat=0.0, spec=0.15), well=0.62)
    objs.append(plate)
    S = 0.07
    sponge_m, nt, b = new_mat('Savoiardi')
    setp(b, rough=0.6, sss=0.3, sss_scale=0.003)
    tc = node(nt, 'ShaderNodeTexCoord')
    v = node(nt, 'ShaderNodeTexVoronoi', feature='F1'); v.inputs['Scale'].default_value = 700
    link(nt, tc.outputs['Object'], v.inputs['Vector'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 90; nz.inputs['Detail'].default_value = 6
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r = ramp(nt, [(0.3, srgb('#4A2410')), (0.5, srgb('#7A4520')), (0.7, srgb('#A0683A'))])
    link(nt, nz.outputs['Fac'], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bump_chain(nt, b, v.outputs['Distance'], 0.6, 0.0008)
    cream_m = m_food('Mascarpone', [(0.3, srgb('#F3E6C8')), (0.7, srgb('#FBF3DE'))], rough=0.3, sss=0.6, sss_rad=(1, 0.9, 0.7), coat=0.2, scale=40, bump=0.08)[0]
    cocoa_m, nt, b = new_mat('Cocoa')
    setp(b, rough=0.9, spec=0.08)
    tc = node(nt, 'ShaderNodeTexCoord')
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 600; nz.inputs['Detail'].default_value = 10
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r = ramp(nt, [(0.35, srgb('#1E0C05')), (0.6, srgb('#3A1C0C')), (0.8, srgb('#4E2812'))])
    link(nt, nz.outputs['Fac'], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bump_chain(nt, b, nz.outputs['Fac'], 0.7, 0.0005)

    def slab(name, z0, z1, mat, grow=0.0, amp=0.0006, sd=0, top=0.0, bulge=0.0):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=12, use_grid_fill=True)
        for vv in bm.verts:
            x, y, z = vv.co
            X = x * (S + grow); Y = y * (S + grow)
            Zf = (z + 0.5)
            Z = z0 + Zf * (z1 - z0)
            X += amp * noise.noise(Vector((x * 10 + sd, y * 10, z * 5)))
            Y += amp * noise.noise(Vector((x * 10, y * 10 + sd, z * 5 + 2)))
            if bulge:
                X *= 1 + bulge * math.sin(math.pi * Zf)
                Y *= 1 + bulge * math.sin(math.pi * Zf)
            if z > 0.4 and top:
                Z += top * noise.fractal(Vector((x * 6 + sd, y * 6, 1)), 0.6, 2, 3)
            vv.co = Vector((X, Y, Z))
        ob = obj_from_bm(bm, name, mat)
        add_mod(ob, 'BEVEL', width=0.0018, segments=3)
        subsurf(ob, 2)
        return ob
    z = zs + 0.0003
    seq = [('Sp1', 0.011, sponge_m, -0.0015, 0.0012, 0.0), ('Cr1', 0.013, cream_m, 0.0, 0.0016, 0.035), ('Sp2', 0.011, sponge_m, -0.0015, 0.0012, 0.0),
           ('Cr2', 0.012, cream_m, 0.0, 0.0016, 0.03)]
    for k, (nm, h, m, g, a, bl) in enumerate(seq):
        objs.append(slab(nm, z, z + h, m, g, a, sd=k * 2.3, top=0.0005 if nm.startswith('Cr') else 0, bulge=bl))
        z += h
    objs.append(slab('Cocoa', z - 0.0006, z + 0.0012, cocoa_m, 0.0012, 0.0014, sd=11, top=0.0016))
    ztop = z + 0.0012
    # kakao na talíři
    bpy.context.view_layer.update()
    dust_m = m_food('CocoaDust', [(0.3, srgb('#2B140A')), (0.8, srgb('#4A2614'))], rough=0.95, sss=0.0, scale=300, bump=0.2)[0]
    bvhp = bvh_of([plate])
    objs.append(scatter_bits('CocoaDust', bvhp, 900, (0.0, 0.0), 0.085, (0.00025, 0.0006), dust_m, seed=21, shape=(1, 1, 0.3), flat=True,
                             accept=lambda p, n: max(abs(p.x), abs(p.y)) > S * 0.55))
    # kávová zrna
    bean_m, nt, b = new_mat('Bean')
    setp(b, base=srgb('#3A1F10'), rough=0.3, coat=0.6)
    for i, (x, y, a) in enumerate([(0.058, 0.035, 0.4), (0.066, 0.02, 1.9), (0.05, 0.05, 3.0)]):
        bm = bmesh.new()
        uv_sphere_bm(bm, Vector((0, 0, 0)), (0.006, 0.0045, 0.0032), 16, 10)
        bo = obj_from_bm(bm, 'Bean%d' % i, bean_m)
        for vv in bo.data.vertices:
            if vv.co.z > 0 and abs(vv.co.y) < 0.0009:
                vv.co.z -= 0.0012 * (1 - abs(vv.co.y) / 0.0009)
        subsurf(bo, 2)
        bo.location = (x, y, zs + 0.0028)
        bo.rotation_euler.z = a
        objs.append(bo)
    # máta
    mint_m = m_leaf('Mint', srgb('#1F5A16'), srgb('#3C8424'), sss=0.4)
    for i, (a, tilt) in enumerate([(0.3, 0.35), (2.6, 0.45)]):
        lf = leaf_mesh('Mint%d' % i, 0.026, 0.016, mint_m, fold=0.4, curl=0.3, seed=i + 50, serr=0.08)
        lf.location = (-0.006, 0.004, ztop + 0.001)
        lf.rotation_euler = (tilt * 0.2, -tilt * 0.5, a)
        objs.append(lf)
    for o in objs:
        o.location.x += cx; o.location.y += cy
    return objs


DISHES = {'carbonara': carbonara, 'basilico': pizza, 'funghi': risotto, 'lasagne': lasagne, 'tiramisu': tiramisu}


# ======================= SUROVINY (samostatně) =======================

def ing_tomato():
    m, nt, b = new_mat('CherryTom')
    setp(b, base=srgb('#D5260E'), rough=0.12, sss=0.25, sss_scale=0.003, coat=0.6)
    tc = node(nt, 'ShaderNodeTexCoord')
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r = ramp(nt, [(0.35, srgb('#B3180A')), (0.65, srgb('#E2361A'))]); link(nt, nz.outputs['Fac'], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bm = bmesh.new(); uv_sphere_bm(bm, Vector((0, 0, 0)), (0.016, 0.016, 0.0145), 32, 20)
    ob = obj_from_bm(bm, 'Tom', m); subsurf(ob, 1)
    for v in ob.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        v.co.x *= 1 + 0.025 * math.cos(5 * a); v.co.y *= 1 + 0.025 * math.cos(5 * a)
    g = m_leaf('Calyx', srgb('#2F5E1A'), srgb('#4F8A2A'), sss=0.2)
    objs = [ob]
    for k in range(5):
        lf = leaf_mesh('Sep%d' % k, 0.012, 0.004, g, fold=0.2, curl=-0.6, seed=k)
        lf.location = (0, 0, 0.0142); lf.rotation_euler = (0, -0.25, k * 2 * math.pi / 5)
        objs.append(lf)
    st = curve_obj('Stem', [[(0, 0, 0.0138), (0.0005, 0, 0.018), (0.002, 0, 0.021)]], 0.0011, g)
    objs.append(st)
    return objs


def ing_basil(seed=1):
    return [basil_leaf('BasilIng', seed=seed, length=0.06, mat=m_leaf('BasilI', srgb('#1F5A16'), srgb('#3D8A22')))]


def ing_mint():
    g = m_leaf('MintI', srgb('#22621A'), srgb('#4E9C2C'), sss=0.4)
    objs = []
    for k, (a, l, z) in enumerate([(0.0, 0.03, 0.0), (2.6, 0.026, 0.0015), (4.4, 0.022, 0.003)]):
        lf = leaf_mesh('MintL%d' % k, l, l * 0.62, g, fold=0.45, curl=0.2, seed=k + 3, serr=0.1)
        lf.rotation_euler = (0, -0.35, a); lf.location = (0, 0, z)
        objs.append(lf)
    return objs


def ing_chili():
    m, nt, b = new_mat('Chili'); setp(b, base=srgb('#C4120A'), rough=0.1, sss=0.2, sss_scale=0.002, coat=0.8)
    g = new_mat('ChiliStem')[0]; setp(g.node_tree.nodes['Principled BSDF'], base=srgb('#3E6B1E'), rough=0.4)
    pts = []
    for k in range(30):
        t = k / 29
        x = 0.07 * t
        y = 0.012 * math.sin(t * 2.4)
        z = 0.006 * math.sin(t * 3.1)
        r = 0.0085 * (1 - t ** 1.6) ** 0.7 * (0.75 + 0.25 * math.sin(min(1, t * 6) * math.pi / 2)) + 0.0004
        pts.append((x, y, z, r / 0.0085))
    ch = curve_obj('Chili', [pts], 0.0085, m, res=6)
    st = curve_obj('ChStem', [[(0.002, 0, 0), (-0.008, 0.002, 0.004), (-0.016, 0.004, 0.006)]], 0.0016, g)
    cap = bmesh.new(); uv_sphere_bm(cap, Vector((-0.0005, 0, 0)), (0.004, 0.0085, 0.0085), 16, 10)
    co = obj_from_bm(cap, 'ChCap', g); subsurf(co, 1)
    return [ch, st, co]


def ing_garlic():
    m, nt, b = new_mat('Garlic'); setp(b, base=srgb('#F2E9DA'), rough=0.45, sss=0.5, sss_scale=0.004)
    tc = node(nt, 'ShaderNodeTexCoord')
    wv = node(nt, 'ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 25; wv.inputs['Detail'].default_value = 6
    link(nt, tc.outputs['Object'], wv.inputs['Vector'])
    r = ramp(nt, [(0.3, srgb('#E6D8C2')), (0.6, srgb('#F7F0E4')), (0.95, srgb('#DCC3C8'))]); link(nt, wv.outputs['Fac'], r.inputs['Fac'])
    link(nt, r.outputs['Color'], b.inputs['Base Color']); bump_chain(nt, b, wv.outputs['Fac'], 0.25, 0.001)
    bm = bmesh.new(); uv_sphere_bm(bm, Vector((0, 0, 0)), (0.022, 0.022, 0.019), 40, 24)
    ob = obj_from_bm(bm, 'Garlic', m)
    for v in ob.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = 1 + 0.06 * abs(math.cos(4 * a)) - 0.04
        v.co.x *= k; v.co.y *= k
        if v.co.z > 0:
            f = v.co.z / 0.019
            v.co.x *= 1 - 0.55 * f ** 2; v.co.y *= 1 - 0.55 * f ** 2; v.co.z *= 1 + 0.35 * f ** 2
        else:
            v.co.z *= 0.75
    subsurf(ob, 2)
    tip = curve_obj('GTip', [[(0, 0, 0.022), (0.001, 0, 0.03), (0.003, 0.001, 0.034)]], 0.0022, m)
    return [ob, tip]


def ing_egg():
    m, nt, b = new_mat('Egg'); setp(b, rough=0.45, sss=0.15, sss_scale=0.003)
    tc = node(nt, 'ShaderNodeTexCoord')
    v = node(nt, 'ShaderNodeTexNoise'); v.inputs['Scale'].default_value = 300; v.inputs['Detail'].default_value = 4
    link(nt, tc.outputs['Object'], v.inputs['Vector'])
    r = ramp(nt, [(0.45, srgb('#B8754A')), (0.5, srgb('#D69A6C')), (1.0, srgb('#E2AB80'))]); link(nt, v.outputs['Fac'], r.inputs['Fac'])
    link(nt, r.outputs['Color'], b.inputs['Base Color']); bump_chain(nt, b, v.outputs['Fac'], 0.1, 0.0005)
    bm = bmesh.new(); uv_sphere_bm(bm, Vector((0, 0, 0)), (0.021, 0.021, 0.028), 32, 24)
    ob = obj_from_bm(bm, 'Egg', m)
    for vv in ob.data.vertices:
        if vv.co.z > 0:
            f = vv.co.z / 0.028
            vv.co.x *= 1 - 0.18 * f; vv.co.y *= 1 - 0.18 * f
    subsurf(ob, 1)
    return [ob]


def ing_cheese():
    m, nt, b = m_food('ParmI', [(0.3, srgb('#E6C27A')), (0.7, srgb('#F1D69A'))], rough=0.55, sss=0.45, sss_scale=0.003, scale=120, bump=0.9, bump_scale=300)
    rind = new_mat('Rind')[0]; setp(rind.node_tree.nodes['Principled BSDF'], base=srgb('#B07A2E'), rough=0.6)
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in [(0, 0, 0), (0.06, -0.022, 0), (0.06, 0.022, 0), (0, 0, 0.032), (0.06, -0.022, 0.032), (0.06, 0.022, 0.032)]]
    bm.faces.new((vs[0], vs[2], vs[1])); bm.faces.new((vs[3], vs[4], vs[5]))
    bm.faces.new((vs[0], vs[1], vs[4], vs[3])); bm.faces.new((vs[1], vs[2], vs[5], vs[4])); bm.faces.new((vs[2], vs[0], vs[3], vs[5]))
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=8, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for v in bm.verts:
        v.co += Vector((0, 0, 0)) + 0.0012 * Vector((noise.noise(v.co * 160), noise.noise(v.co * 160 + Vector((3, 0, 0))), noise.noise(v.co * 160 + Vector((0, 5, 0)))))
    ob = obj_from_bm(bm, 'Cheese', m)
    ob.data.materials.append(rind)
    for p in ob.data.polygons:
        if p.center.x > 0.0585:
            p.material_index = 1
    add_mod(ob, 'BEVEL', width=0.0015, segments=2, limit_method='ANGLE')
    ob.location = (-0.03, 0, 0)
    return [ob]


def ing_mushroom():
    m, nt, b = new_mat('Porc'); setp(b, rough=0.5, sss=0.2, sss_scale=0.003)
    tc = node(nt, 'ShaderNodeTexCoord'); sep = node(nt, 'ShaderNodeSeparateXYZ'); link(nt, tc.outputs['Object'], sep.inputs[0])
    mr = node(nt, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.024; mr.inputs['From Max'].default_value = 0.03
    link(nt, sep.outputs['Z'], mr.inputs['Value'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    add = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); add.inputs[1].default_value = 0.15
    link(nt, nz.outputs['Fac'], add.inputs[0]); link(nt, mr.outputs['Result'], add.inputs[2])
    r = ramp(nt, [(0.1, srgb('#E3D3B5')), (0.3, srgb('#CDB48A')), (0.75, srgb('#7A4520')), (1.0, srgb('#5A2E14'))])
    link(nt, add.outputs[0], r.inputs['Fac']); link(nt, r.outputs['Color'], b.inputs['Base Color'])
    bump_chain(nt, b, nz.outputs['Fac'], 0.25, 0.001)
    prof = [(0, 0.0), (0.011, 0.0), (0.0135, 0.004), (0.0145, 0.012), (0.012, 0.022), (0.0115, 0.025), (0.028, 0.027), (0.031, 0.032),
            (0.028, 0.040), (0.018, 0.047), (0.0, 0.049)]
    ob = lathe('Mush', prof, 64, m, rnoise=0.04, seed=2)
    subsurf(ob, 2)
    return [ob]


def ing_mozz():
    m, nt, b = new_mat('MozzI'); setp(b, base=srgb('#FAF6EC'), rough=0.18, sss=0.6, sss_scale=0.006, coat=0.5)
    b.inputs['Subsurface Radius'].default_value = (1, 0.9, 0.75)
    tc = node(nt, 'ShaderNodeTexCoord'); nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40
    link(nt, tc.outputs['Object'], nz.inputs['Vector']); bump_chain(nt, b, nz.outputs['Fac'], 0.15, 0.001)
    bm = bmesh.new(); uv_sphere_bm(bm, Vector((0, 0, 0)), (0.026, 0.026, 0.023), 32, 20)
    ob = obj_from_bm(bm, 'Mozz', m)
    for v in ob.data.vertices:
        if v.co.z > 0.016:
            v.co.z += 0.004 * ((v.co.z - 0.016) / 0.007) ** 2
    subsurf(ob, 2)
    return [ob]


def ing_pepper():
    m = m_food('PepI', [(0.3, srgb('#1A120D')), (0.8, srgb('#3B2B20'))], rough=0.55, sss=0.0, scale=200, bump=1.0, bump_scale=500)[0]
    rnd = random.Random(4)
    bm = bmesh.new()
    for k in range(7):
        a = k * 2 * math.pi / 7 + rnd.random() * 0.4
        r = 0.0 if k == 0 else 0.0075
        uv_sphere_bm(bm, Vector((r * math.cos(a), r * math.sin(a), 0.0 + (0.004 if k == 0 else 0))), (0.0026, 0.0026, 0.0025), 14, 10, None, 0.25, k)
    ob = obj_from_bm(bm, 'Pepper', m); subsurf(ob, 1)
    return [ob]


def ing_coffee():
    m, nt, b = new_mat('Coffee'); setp(b, base=srgb('#3B1E0E'), rough=0.25, coat=0.6)
    objs = []
    for k, (x, y, a, flip) in enumerate([(0, 0, 0.3, 0), (0.014, 0.006, 1.8, 1), (-0.004, 0.014, 2.9, 0)]):
        bm = bmesh.new(); uv_sphere_bm(bm, Vector((0, 0, 0)), (0.0085, 0.0062, 0.0045), 24, 16)
        bo = obj_from_bm(bm, 'Bean%d' % k, m)
        for vv in bo.data.vertices:
            if vv.co.z > 0 and abs(vv.co.y) < 0.0012:
                vv.co.z -= 0.0016 * (1 - abs(vv.co.y) / 0.0012)
        subsurf(bo, 2)
        bo.location = (x, y, 0); bo.rotation_euler = (math.pi * flip, 0, a)
        objs.append(bo)
    return objs


def ing_biscuit():
    m, nt, b = m_food('Savo', [(0.3, srgb('#C98A44')), (0.7, srgb('#E1AC62'))], rough=0.6, sss=0.25, scale=40, bump=0.4, bump_scale=200)
    sug = m_food('Sugar', [(0.3, srgb('#F4ECDD')), (0.8, srgb('#FFFFFF'))], rough=0.3, sss=0.2, scale=300, bump=0.3)[0]
    pts = []
    for k in range(24):
        t = k / 23
        x = 0.09 * t
        r = 0.011 * (0.88 + 0.12 * math.cos(t * 2 * math.pi * 2)) * (1 - (2 * t - 1) ** 8) ** 0.3 + 0.002
        pts.append((x, 0, 0, r / 0.011))
    ob = curve_obj('Savoiardo', [pts], 0.011, m, res=8)
    ob.scale = (1, 1, 0.55)
    bpy.context.view_layer.update()
    bvh = bvh_of([ob])
    s = scatter_bits('Sugar', bvh, 160, (0.045, 0), 0.05, (0.0004, 0.0008), sug, seed=3, accept=lambda p, n: n.z > 0.5)
    ob.location.x -= 0.045
    s.location.x -= 0.045
    return [ob, s]


INGS = {'tomato': ing_tomato, 'basil': ing_basil, 'mint': ing_mint, 'chilli': ing_chili, 'garlic': ing_garlic, 'egg': ing_egg,
        'cheese': ing_cheese, 'mushroom': ing_mushroom, 'mozz': ing_mozz, 'pepper': ing_pepper, 'coffee': ing_coffee, 'biscuit': ing_biscuit}
