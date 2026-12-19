# Fotorealistické scény zařízení pro easyforlife.cz a lukasochrana.cz (Blender 5.3, Cycles).
# Spuštění: Blender -b -P kit.py -- <scéna> [vzorky]   (scény viz scenes.py)
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

# ---------- základ ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    s.cycles.device = "GPU"
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 8
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.view_settings.view_transform = "Khronos PBR Neutral"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_depth = "8"
    s.render.film_transparent = False
    return s

def mat(name, color=(0.8, 0.8, 0.8), metal=0.0, rough=0.5, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m

def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def link(o, m):
    o.data.materials.append(m)
    return o

def obj(name, me):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o

def rr_pts(w, h, r, seg=12):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def slab(name, w, h, r, t, bevel=0.0, seg=12):
    """Zaoblený kvádr: půdorys w×h s rohy r, tloušťka t (osa z od 0 do t)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vb = [bm.verts.new((x, y, 0)) for x, y in rr_pts(w, h, r, seg)]
    f = bm.faces.new(vb)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ex["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.z = t
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = obj(name, me)
    if bevel:
        md = o.modifiers.new("b", "BEVEL")
        md.width = bevel
        md.segments = 4
        md.limit_method = "ANGLE"
        md.angle_limit = math.radians(50)
        md.harden_normals = False
    for p in me.polygons:
        p.use_smooth = True
    o.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = True
    return o

def rr_plane(name, w, h, r, seg=12):
    """Plochá zaoblená plocha s UV 0–1 přes celý obdélník."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    pts = rr_pts(w, h, r, seg)
    f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    uv = bm.loops.layers.uv.new()
    for l in f.loops:
        l[uv].uv = (l.vert.co.x / w + 0.5, l.vert.co.y / h + 0.5)
    bm.to_mesh(me)
    bm.free()
    return obj(name, me)

def disc(name, r, seg=96):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), 0)) for i in range(seg)])
    uv = bm.loops.layers.uv.new()
    for l in f.loops:
        l[uv].uv = (l.vert.co.x / (2 * r) + 0.5, l.vert.co.y / (2 * r) + 0.5)
    bm.to_mesh(me)
    bm.free()
    return obj(name, me)

def screen_mat(name, img_path, aspect, strength=1.0, rough=0.06):
    """Displej: obrázek jako emise (cover ořez podle poměru plochy) pod lesklým sklem."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.0, 0.0, 0.0, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.5
    img = bpy.data.images.load(img_path)
    iw, ih = img.size
    ia = iw / ih
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "EXTEND"
    tex.interpolation = "Cubic"
    uvn = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    # cover: plocha poměru `aspect` vyplněná obrázkem poměru ia, zarovnání nahoru (u telefonů je důležitý horní okraj)
    if ia > aspect:
        sx = aspect / ia
        mp.inputs["Scale"].default_value = (sx, 1, 1)
        mp.inputs["Location"].default_value = ((1 - sx) / 2, 0, 0)
    else:
        sy = ia / aspect
        mp.inputs["Scale"].default_value = (1, sy, 1)
        mp.inputs["Location"].default_value = (0, 1 - sy, 0)
    nt.links.new(uvn.outputs["UV"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength
    return m

# ---------- materiály ----------
def M():
    if "alu" in bpy.data.materials:
        return {n: bpy.data.materials[n] for n in ("alu", "alu_dark", "black_glass", "bezel", "ti", "frost", "rubber", "keys", "lens")}
    d = {}
    d["alu"] = mat("alu", (0.66, 0.665, 0.675), 1.0, 0.26, **{"Anisotropic": 0.4})
    d["alu_dark"] = mat("alu_dark", (0.20, 0.205, 0.215), 1.0, 0.38)
    d["black_glass"] = mat("black_glass", (0.004, 0.004, 0.005), 0.0, 0.04)
    d["bezel"] = mat("bezel", (0.002, 0.002, 0.002), 0.0, 0.08)
    d["ti"] = mat("ti", (0.42, 0.41, 0.39), 1.0, 0.28)
    d["frost"] = mat("frost", (0.10, 0.10, 0.105), 0.0, 0.45)
    d["rubber"] = mat("rubber", (0.02, 0.02, 0.022), 0.0, 0.7)
    d["keys"] = mat("keys", (0.012, 0.012, 0.013), 0.0, 0.55)
    d["lens"] = mat("lens", (0.0, 0.0, 0.0), 0.0, 0.02, **{"Coat Weight": 1.0})
    return d

def parent(children, p):
    for c in children:
        c.parent = p
    return p

def empty(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e

def place(root, loc, rot_deg):
    root.location = loc
    root.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
    return root

# ---------- zařízení ----------
def laptop(img, loc=(0, 0, 0), rot=(0, 0, 0), angle=112, dark=False, strength=1.0):
    m = M()
    body = m["alu_dark"] if dark else m["alu"]
    W, D, T = 0.3125, 0.2212, 0.0105
    root = empty("laptop")
    base = link(slab("base", W, D, 0.011, T, 0.0022), body)
    base.location = (0, D / 2, 0)
    well = link(rr_plane("well", 0.282, 0.112, 0.004), m["keys"])
    well.location = (0, D - 0.075, T + 0.00005)
    # klávesy
    key = link(slab("key", 0.0158, 0.0152, 0.0022, 0.0009, 0.0004, 3), m["keys"])
    key.location = (-0.282 / 2 + 0.0105, D - 0.0255 - 0.006, T)
    ar = key.modifiers.new("ax", "ARRAY"); ar.count = 15; ar.relative_offset_displace = (1.18, 0, 0)
    ay = key.modifiers.new("ay", "ARRAY"); ay.count = 6; ay.relative_offset_displace = (0, -1.21, 0)
    space = link(slab("space", 0.094, 0.0152, 0.0022, 0.0009, 0.0004, 3), m["keys"])
    space.location = (0, D - 0.0255 - 0.006 - 5 * 0.0184, T)
    tp = link(rr_plane("trackpad", 0.148, 0.093, 0.008), mat("tp", (0.62, 0.62, 0.63) if not dark else (0.16, 0.16, 0.17), 1.0, 0.22))
    tp.location = (0, 0.058, T + 0.00004)
    lid = empty("lid")
    lid.location = (0, D - 0.004, T)
    lt = 0.0042
    shell = link(slab("shell", W, D, 0.011, lt, 0.0016), body)
    shell.rotation_euler = (math.pi / 2, 0, 0); shell.location = (0, lt, D / 2); shell.parent = lid
    face = link(rr_plane("bez", W - 0.002, D - 0.002, 0.010), m["bezel"])
    face.rotation_euler = (math.pi / 2, 0, 0); face.location = (0, -0.00004, D / 2); face.parent = lid
    sw, sh = W - 0.016, D - 0.020
    scr = link(rr_plane("screen", sw, sh, 0.006), screen_mat("scr_lap", img, sw / sh, strength))
    scr.rotation_euler = (math.pi / 2, 0, 0); scr.location = (0, -0.00008, D / 2 + 0.002); scr.parent = lid
    lid.rotation_euler = (-math.radians(angle - 90), 0, 0)
    feet = []
    for x in (-0.13, 0.13):
        for y in (0.02, D - 0.02):
            ft = link(disc("foot", 0.006, 24), m["rubber"]); ft.location = (x, y, -0.0012); ft.scale = (1, 1, 1)
            feet.append(ft)
    parent([base, well, key, space, tp, lid] + feet, root)
    # vycentrovat (střed základny v počátku)
    for c in root.children:
        c.location.y -= D / 2
    place(root, loc, rot)
    root.location.z += 0.0012
    return root

def phone(img, loc=(0, 0, 0), rot=(0, 0, 0), strength=1.0, color="ti", lying=True):
    m = M()
    W, H, T = 0.0716, 0.1496, 0.0083
    root = empty("phone")
    frame = link(slab("frame", W, H, 0.0115, T, 0.0012, 16), m[color] if color in m else mat("fr", srgb(color), 1.0, 0.3))
    frame.location = (0, 0, 0)
    glass = link(rr_plane("glass", W - 0.0006, H - 0.0006, 0.0112, 16), m["bezel"])
    glass.location = (0, 0, T + 0.00003)
    sw, sh = W - 0.0034, H - 0.0034
    scr = link(rr_plane("screen", sw, sh, 0.0098, 16), screen_mat("scr_ph", img, sw / sh, strength))
    scr.location = (0, 0, T + 0.00006)
    island = link(slab("island", 0.0122, 0.0036, 0.0018, 0.00005, 0, 8), m["bezel"])
    island.location = (0, H / 2 - 0.0062, T + 0.00007)
    back = link(rr_plane("back", W - 0.0012, H - 0.0012, 0.011, 16), m["frost"])
    back.location = (0, 0, -0.00003); back.rotation_euler = (math.pi, 0, 0)
    bump = link(slab("bump", 0.0345, 0.0355, 0.0085, 0.0011, 0.0005, 10), m["frost"])
    bump.location = (-W / 2 + 0.0035 + 0.0172, H / 2 - 0.0035 - 0.0178, -0.0011)
    lens = []
    for x, y in ((-0.0085, 0.0088), (-0.0085, -0.0088), (0.0088, 0.0)):
        c = link(disc("lens", 0.0062, 48), m["lens"]); c.rotation_euler = (math.pi, 0, 0)
        c.location = (bump.location.x + x, bump.location.y + y, -0.00115)
        lens.append(c)
        ring = link(slab("ring", 0.0136, 0.0136, 0.0068, 0.0012, 0.0004, 10), m["ti"])
        ring.location = (c.location.x, c.location.y, -0.0023)
        lens.append(ring)
    for y in (0.035, 0.018, 0.002):
        btn = link(slab("btn", 0.001, 0.010 if y != 0.035 else 0.006, 0.0005, 0.003, 0.0003, 4), m[color] if color in m else frame.data.materials[0])
        btn.location = (-W / 2 - 0.0007, y + 0.02, T / 2 - 0.0015)
        lens.append(btn)
    parent([frame, glass, scr, island, back, bump] + lens, root)
    if lying:
        for c in root.children:
            c.location.z += 0.0023
    place(root, loc, rot)
    return root

def tablet(img, loc=(0, 0, 0), rot=(0, 0, 0), strength=1.0, landscape=False):
    m = M()
    W, H, T = 0.1785, 0.2476, 0.0061
    if landscape:
        W, H = H, W
    root = empty("tablet")
    frame = link(slab("frame", W, H, 0.012, T, 0.0012, 16), m["alu_dark"])
    glass = link(rr_plane("glass", W - 0.0006, H - 0.0006, 0.0118, 16), m["bezel"]); glass.location = (0, 0, T + 0.00003)
    sw, sh = W - 0.0172, H - 0.0172
    scr = link(rr_plane("screen", sw, sh, 0.0072, 16), screen_mat("scr_tab", img, sw / sh, strength))
    scr.location = (0, 0, T + 0.00006)
    parent([frame, glass, scr], root)
    place(root, loc, rot)
    return root

def watch(img, loc=(0, 0, 0), rot=(0, 0, 0), strength=1.0, strap_col="#1d1f21"):
    """Kulaté sportovní hodinky (případ Garmin) na stole: pouzdro nahoře, řemínek jako stojící smyčka."""
    m = M()
    R = 0.0235
    root = empty("watch")
    case = bpy.data.meshes.new("case")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=96, radius1=R, radius2=R * 0.97, depth=0.0115)
    bm.to_mesh(case); bm.free()
    co = obj("case", case); co.location = (0, 0, 0.0115 / 2)
    md = co.modifiers.new("b", "BEVEL"); md.width = 0.0018; md.segments = 5
    for p in case.polygons: p.use_smooth = True
    link(co, mat("case_m", (0.035, 0.036, 0.038), 0.0, 0.45))
    bez = bpy.data.meshes.new("bez")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=96, radius1=R * 0.99, radius2=R * 0.95, depth=0.0022)
    bm.to_mesh(bez); bm.free()
    bo = obj("bezel", bez); bo.location = (0, 0, 0.0115 + 0.0011)
    mb = bo.modifiers.new("b", "BEVEL"); mb.width = 0.0006; mb.segments = 3
    for p in bez.polygons: p.use_smooth = True
    link(bo, mat("bez_m", (0.55, 0.55, 0.56), 1.0, 0.3))
    blk = link(disc("blk", R * 0.90, 96), m["bezel"]); blk.location = (0, 0, 0.0115 + 0.00225)
    scr = link(disc("screen", R * 0.80, 96), screen_mat("scr_w", img, 1.0, strength, 0.05)); scr.location = (0, 0, 0.0115 + 0.0023)
    btns = []
    for a in (35, -35, 145, 180, 215):
        b = bpy.data.meshes.new("btn"); bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=0.0016, radius2=0.0016, depth=0.0035)
        bm.to_mesh(b); bm.free()
        bt = link(obj("btn", b), bo.data.materials[0])
        bt.rotation_euler = (0, math.pi / 2, math.radians(a))
        bt.location = ((R + 0.0006) * math.cos(math.radians(a)), (R + 0.0006) * math.sin(math.radians(a)), 0.006)
        btns.append(bt)
    # řemínek: stojící smyčka v rovině YZ, šířka v ose X (páska + solidify)
    import mathutils.geometry as G
    ctrl = [Vector(p) for p in [(0, R * 0.80, 0.004), (0, 0.033, -0.010), (0, 0.027, -0.048), (0, 0.0, -0.0615), (0, -0.027, -0.048), (0, -0.033, -0.010), (0, -R * 0.80, 0.004)]]
    path = []
    for i in range(len(ctrl) - 1):
        p0 = ctrl[max(i - 1, 0)]; p1 = ctrl[i]; p2 = ctrl[i + 1]; p3 = ctrl[min(i + 2, len(ctrl) - 1)]
        for k in range(12):
            t = k / 12
            path.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    path.append(ctrl[-1])
    sme = bpy.data.meshes.new("strap"); bm = bmesh.new(); sw2 = 0.011
    rows = [(bm.verts.new((-sw2, p.y, p.z)), bm.verts.new((sw2, p.y, p.z))) for p in path]
    for (a1, b1), (a2, b2) in zip(rows, rows[1:]):
        bm.faces.new((a1, b1, b2, a2))
    bm.to_mesh(sme); bm.free()
    st = obj("strap", sme)
    for p in sme.polygons: p.use_smooth = True
    sol = st.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.0028; sol.offset = 1
    bv = st.modifiers.new("b", "BEVEL"); bv.width = 0.0007; bv.segments = 2
    st.modifiers.new("sub", "SUBSURF").levels = 1
    link(st, mat("strap_m", srgb(strap_col), 0.0, 0.62))
    parent([co, bo, blk, scr, st] + btns, root)
    for c in root.children:
        c.location.z += 0.062 + 0.0014
    place(root, loc, rot)
    return root

# ---------- prostředí ----------
def wood_mat(tone="oak"):
    """Dřevo z protaženého šumu (vlákna podél X) + jemné skvrny; bez pravidelných pruhů."""
    m = bpy.data.materials.new("wood")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    def nz(scale, sx, sy, det, rough):
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (sx, sy, 1.0)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = det; n.inputs["Roughness"].default_value = rough
        n.inputs["Distortion"].default_value = 0.4
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        return n
    grain = nz(6.0, 0.08, 4.0, 12, 0.62)
    fine = nz(40.0, 0.05, 6.0, 6, 0.7)
    blot = nz(2.5, 1.0, 1.0, 3, 0.5)
    m1 = nt.nodes.new("ShaderNodeMix"); m1.data_type = "FLOAT"; m1.inputs["Factor"].default_value = 0.35
    nt.links.new(grain.outputs["Fac"], m1.inputs["A"]); nt.links.new(fine.outputs["Fac"], m1.inputs["B"])
    m2 = nt.nodes.new("ShaderNodeMix"); m2.data_type = "FLOAT"; m2.inputs["Factor"].default_value = 0.25
    nt.links.new(m1.outputs["Result"], m2.inputs["A"]); nt.links.new(blot.outputs["Fac"], m2.inputs["B"])
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cols = {"oak": ("#b48a5c", "#dcc09a"), "walnut": ("#3e2a1d", "#6e4c33"), "ash": ("#c9b292", "#e8d9c0")}[tone]
    cr.color_ramp.elements[0].color = (*srgb(cols[0]), 1); cr.color_ramp.elements[1].color = (*srgb(cols[1]), 1)
    cr.color_ramp.elements[0].position = 0.38; cr.color_ramp.elements[1].position = 0.62
    nt.links.new(m2.outputs["Result"], cr.inputs["Fac"])
    nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    rr = nt.nodes.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = 0.38; rr.inputs["To Max"].default_value = 0.55
    nt.links.new(m1.outputs["Result"], rr.inputs["Value"]); nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])
    bmp = nt.nodes.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.04; bmp.inputs["Distance"].default_value = 0.0003
    nt.links.new(fine.outputs["Fac"], bmp.inputs["Height"]); nt.links.new(bmp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Coat Weight"].default_value = 0.1
    b.inputs["Coat Roughness"].default_value = 0.25
    return m

def plain_mat(name, hexcol, rough=0.85, bump=0.0, scale=60.0):
    m = mat(name, srgb(hexcol), 0.0, rough)
    if bump:
        nt = m.node_tree
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 10
        bm = nt.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = bump; bm.inputs["Distance"].default_value = 0.0004
        nt.links.new(nz.outputs["Fac"], bm.inputs["Height"]); nt.links.new(bm.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])
    return m

def desk(tone="oak", wall="#efece6", wall_dist=0.9, surface=None):
    top = bpy.data.meshes.new("desk")
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=2.0); bm.to_mesh(top); bm.free()
    d = obj("desk", top)
    link(d, surface or wood_mat(tone))
    if wall:
        wm = bpy.data.meshes.new("wall"); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=3.0); bm.to_mesh(wm); bm.free()
        w = obj("wall", wm); w.rotation_euler = (math.pi / 2, 0, 0); w.location = (0, wall_dist, 0)
        link(w, plain_mat("wall_m", wall, 0.9, 0.15, 40))
    return d

def world(hdr="interior", strength=0.35, rot=0.0):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(f"/Applications/Blender.app/Contents/Resources/5.3/datafiles/studiolights/world/{hdr}.exr")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, 0, math.radians(rot))
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
    bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = strength
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])

def area(loc, target=(0, 0, 0), size=(1.2, 0.8), power=600, color=(1.0, 0.96, 0.9)):
    l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color
    o = obj("area", l); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o

def sun(azim, elev, strength=3.0, angle=3.0, color=(1.0, 0.95, 0.86)):
    l = bpy.data.lights.new("sun", "SUN"); l.energy = strength; l.angle = math.radians(angle); l.color = color
    o = obj("sun", l)
    d = Vector((math.cos(math.radians(elev)) * math.cos(math.radians(azim)), math.cos(math.radians(elev)) * math.sin(math.radians(azim)), math.sin(math.radians(elev))))
    o.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    return o

def camera(loc, target, lens=50, fstop=4.0, focus=None, res=(1600, 1000), shift=(0, 0)):
    s = bpy.context.scene
    c = bpy.data.cameras.new("cam"); c.lens = lens
    c.shift_x, c.shift_y = shift
    o = obj("cam", c); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop
    c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = res
    s.render.resolution_percentage = 100
    return o

# ---------- rekvizity ----------
def mug(loc, col="#f2efe9", r=0.041, h=0.095):
    me = bpy.data.meshes.new("mug"); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=64, radius1=r * 0.94, radius2=r, depth=h)
    bm.to_mesh(me); bm.free()
    o = obj("mug", me); o.location = (loc[0], loc[1], h / 2)
    top = [f for f in me.polygons if f.normal.z > 0.9]
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.0045
    bv = o.modifiers.new("b", "BEVEL"); bv.width = 0.0015; bv.segments = 3
    for p in me.polygons: p.use_smooth = True
    # otevřený horní okraj: smazat horní stěnu
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z > 0.9], context="FACES"); bm.to_mesh(me); bm.free()
    cm = mat("cer", srgb(col), 0.0, 0.18, **{"Coat Weight": 0.6})
    link(o, cm)
    hm = bpy.data.meshes.new("handle"); bm = bmesh.new()
    bmesh.ops.create_circle(bm, segments=8, radius=1)
    bm.free()
    bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.0058, location=(loc[0] + r + 0.012, loc[1], h * 0.52), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.active_object; t.scale = (0.8, 1.0, 1.15)
    for p in t.data.polygons: p.use_smooth = True
    t.data.materials.append(cm)
    coffee = link(disc("coffee", r - 0.006, 64), mat("cof", (0.05, 0.022, 0.01), 0.0, 0.05)); coffee.location = (loc[0], loc[1], h * 0.86)
    return o

def notebook(loc, rot_z=0, col="#2d3a35", w=0.148, h=0.21, t=0.012, open_paper=False):
    o = link(slab("nb", w, h, 0.004, t, 0.0015, 4), mat("nbc", srgb(col), 0.0, 0.7))
    pg = link(slab("pages", w - 0.004, h - 0.006, 0.003, t - 0.002, 0.0005, 4), mat("pap", srgb("#f3efe6"), 0.0, 0.9))
    pg.location = (0.002, 0, 0.001)
    e = empty("nbroot"); parent([o, pg], e)
    place(e, loc, (0, 0, rot_z))
    return e

def pencil(loc, rot_z=0, col="#e7b43a", L=0.17):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0036, depth=L, location=(0, 0, 0), rotation=(0, math.pi / 2, 0))
    p = bpy.context.active_object; p.data.materials.append(mat("pcl", srgb(col), 0.0, 0.4))
    bv = p.modifiers.new("b", "BEVEL"); bv.width = 0.0004; bv.segments = 2
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.0036, radius2=0.0006, depth=0.018, location=(L / 2 + 0.009, 0, 0), rotation=(0, math.pi / 2, 0))
    c = bpy.context.active_object; c.data.materials.append(mat("wd", srgb("#d9b98e"), 0.0, 0.7))
    e = empty("pencil"); parent([p, c], e)
    place(e, (loc[0], loc[1], 0.0036), (0, 0, rot_z))
    return e

def paper(img, loc, w, h, rot_z=0):
    o = link(rr_plane("paper", w, h, 0.0005, 1), None) if False else rr_plane("paper", w, h, 0.0005, 1)
    m = bpy.data.materials.new("paper"); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.85
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = bpy.data.images.load(img)
    nt.links.new(tx.outputs["Color"], b.inputs["Base Color"])
    o.data.materials.append(m)
    o.location = (loc[0], loc[1], 0.0003); o.rotation_euler = (0, 0, math.radians(rot_z))
    return o

def plant(loc, h=0.28):
    """Hrnek s jednoduchou rostlinou (listy jako ohnuté elipsy) – jen do pozadí, mimo ostrost."""
    pot = link(slab("pot", 0.11, 0.11, 0.054, 0.10, 0.004, 16), mat("pot", srgb("#d8d2c6"), 0.0, 0.8))
    pot.location = (loc[0], loc[1], 0)
    leafm = mat("leaf", srgb("#3f6b3a"), 0.0, 0.45, **{"Subsurface Weight": 0.2})
    import random
    random.seed(4)
    for i in range(11):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1)
        lf = bpy.context.active_object
        lf.scale = (0.022, 0.07, 0.003)
        a = random.uniform(0, 2 * math.pi); tilt = random.uniform(25, 60)
        lf.location = (loc[0] + 0.03 * math.cos(a), loc[1] + 0.03 * math.sin(a), 0.10 + random.uniform(0.03, h - 0.1))
        lf.rotation_euler = (math.radians(tilt), 0, a + math.pi / 2)
        for p in lf.data.polygons: p.use_smooth = True
        lf.data.materials.append(leafm)
    return pot


# ---------- autodíly (lukasochrana.cz) ----------
def _cyl(name, r, depth, loc=(0, 0, 0), seg=128):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    o.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = True
    return o

def _cut(o, cutter):
    md = o.modifiers.new("cut", "BOOLEAN"); md.operation = "DIFFERENCE"; md.object = cutter; md.solver = "EXACT"
    cutter.hide_render = True; cutter.hide_viewport = True
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier="cut")
    bpy.data.objects.remove(cutter)

def _setmat(o, m):
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = 0

def _turned_steel():
    """Třecí plocha kotouče: soustružené soustředné stopy (anizotropie + jemné kroužky v drsnosti)."""
    m = mat("turned", (0.56, 0.56, 0.56), 1.0, 0.25, **{"Anisotropic": 0.85})
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.wave_type = "RINGS"; wv.inputs["Scale"].default_value = 260; wv.inputs["Distortion"].default_value = 1.5; wv.inputs["Detail"].default_value = 2
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    rr = nt.nodes.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = 0.18; rr.inputs["To Max"].default_value = 0.34
    nt.links.new(wv.outputs["Fac"], rr.inputs["Value"]); nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])
    bm = nt.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.05; bm.inputs["Distance"].default_value = 0.0002
    nt.links.new(wv.outputs["Fac"], bm.inputs["Height"]); nt.links.new(bm.outputs["Normal"], b.inputs["Normal"])
    # tangenta po obvodu kvůli anizotropnímu odlesku
    tg = nt.nodes.new("ShaderNodeTangent"); tg.direction_type = "RADIAL"; tg.axis = "Z"
    nt.links.new(tg.outputs["Tangent"], b.inputs["Tangent"])
    return m

def brake_disc(loc, rot=(0, 0, 0)):
    steel = _turned_steel()
    cast = mat("cast", (0.20, 0.20, 0.205), 0.85, 0.48)
    rust = mat("rust", (0.13, 0.065, 0.035), 0.1, 0.9)
    R, PT, GAP = 0.140, 0.0085, 0.009
    parts = []
    for z in (0, PT + GAP):
        p = _cyl("plate", R, PT, (0, 0, z + PT / 2))
        _cut(p, _cyl("in", 0.092, 0.1, (0, 0, z + PT / 2)))
        bv = p.modifiers.new("b", "BEVEL"); bv.width = 0.0008; bv.segments = 2
        _setmat(p, steel); parts.append(p)
    core = _cyl("core", R - 0.004, GAP + 0.001, (0, 0, PT + GAP / 2))
    _cut(core, _cyl("cin", 0.09, 0.1, (0, 0, PT + GAP / 2)))
    _setmat(core, rust); parts.append(core)
    # žebra ve větrací mezeře
    for i in range(40):
        a = 2 * math.pi * i / 40
        bpy.ops.mesh.primitive_cube_add(size=1, location=((R - 0.012) * math.cos(a), (R - 0.012) * math.sin(a), PT + GAP / 2), rotation=(0, 0, a))
        v = bpy.context.active_object; v.scale = (0.026, 0.0045, GAP); _setmat(v, rust); parts.append(v)
    T = 2 * PT + GAP
    hat = _cyl("hat", 0.092, 0.044, (0, 0, T + 0.022 - 0.006))
    _cut(hat, _cyl("bore", 0.0335, 0.2, (0, 0, 0.03)))
    for i in range(5):
        a = 2 * math.pi * i / 5
        _cut(hat, _cyl("lug", 0.0072, 0.2, (0.057 * math.cos(a), 0.057 * math.sin(a), 0.03), 32))
    bv = hat.modifiers.new("b", "BEVEL"); bv.width = 0.0025; bv.segments = 3
    _setmat(hat, cast); parts.append(hat)
    e = empty("disc"); parent(parts, e)
    place(e, (loc[0], loc[1], 0), rot)
    return e

def pads(loc, rot_z=0):
    back = mat("backing", (0.035, 0.035, 0.037), 0.5, 0.42)
    fric = plain_mat("friction", "#3b3936", 0.95, 0.6, 900)
    out = []
    for i, (dx, dz) in enumerate(((0, 0), (0.012, 0.0))):
        bp = link(slab("bp", 0.138, 0.056, 0.008, 0.0052, 0.0006, 8), back)
        for x in (-0.076, 0.076):
            ear = link(slab("ear", 0.022, 0.016, 0.006, 0.0052, 0.0006, 6), back); ear.location = (x, 0.014, 0); ear.parent = bp
        fr = link(slab("fr", 0.120, 0.048, 0.018, 0.0095, 0.0025, 10), fric)
        fr.location = (0, 0, 0.0055)
        e = empty("pad"); parent([bp, fr], e)
        e.location = (0, -0.03 + i * 0.068, 0) if i else (0, 0.035, 0)
        out.append(e)
    root = empty("pads"); parent(out, root)
    place(root, (loc[0], loc[1], 0), (0, 0, rot_z))
    return root

def oil_filter(loc, col="#23324a"):
    paint = mat("paint", srgb(col), 0.2, 0.35, **{"Coat Weight": 0.6, "Coat Roughness": 0.1})
    can = _cyl("can", 0.038, 0.088, (loc[0], loc[1], 0.044 + 0.004))
    bv = can.modifiers.new("b", "BEVEL"); bv.width = 0.009; bv.segments = 6; bv.limit_method = "ANGLE"
    can.data.materials.append(paint)
    base = _cyl("base", 0.036, 0.006, (loc[0], loc[1], 0.003))
    base.data.materials.append(mat("plate", (0.6, 0.6, 0.58), 1.0, 0.3))
    gas = bpy.ops.mesh.primitive_torus_add(major_radius=0.031, minor_radius=0.0028, location=(loc[0], loc[1], 0.0065))
    g = bpy.context.active_object; g.data.materials.append(mat("gasket", (0.02, 0.02, 0.02), 0.0, 0.6))
    # vroubkování pro klíč nahoře
    return can

def render(out, samples=160):
    s = bpy.context.scene
    s.cycles.samples = samples
    s.render.filepath = out
    bpy.ops.render.render(write_still=True)

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    import scenes
    name = argv[0]
    samples = int(argv[1]) if len(argv) > 1 else 160
    reset()
    out = scenes.build(name, globals())
    render(out, samples)
