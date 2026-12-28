# Scény pro kit.py. Každá funkce postaví scénu a vrátí cestu výstupu (PNG).
import os, math

ROOT = os.path.expanduser("~/wt/efl-obrazky")
IMG = f"{ROOT}/site/studio-next/img"
SCR = os.environ.get("SCR_DIR", "/private/tmp/claude-501/s/380612499954/scratchpad/scr")
OUT = os.environ.get("OUT_DIR", "/private/tmp/claude-501/s/380612499954/scratchpad/out")
FACES = f"{ROOT}/site/downloads/cifernikar/nahledy"
RES = tuple(int(x) for x in os.environ.get("RES", "1600x1000").split("x"))

def light_room(K, power=30, warm=(1.0, 0.97, 0.93), hdr="interior", hs=0.22, side=-1, sun=5.0, azim=None, elev=32):
    K["world"](hdr, hs, 40)
    K["area"]((side * 1.3, -0.35, 1.05), (0, 0.05, 0), (1.6, 1.1), power, warm)
    K["area"]((-side * 1.0, -0.9, 0.6), (0, 0.05, 0.05), (1.2, 0.8), power * 0.22, (0.9, 0.95, 1.0))
    if sun:
        K["sun"](azim if azim is not None else (215 if side < 0 else 325), elev, sun)

def hero(K):
    K["desk"]("oak")
    # zařízení u sebe jako sada, čelní přímý pohled (28. 12. přání uživatele)
    K["laptop"](f"{IMG}/apps/fakturant-mac.webp", (-0.05, 0.07, 0), (0, 0, 0), angle=108, strength=1.1)
    K["phone"](f"{IMG}/apps/casomira-iphone.webp", (0.135, -0.085, 0), (0, 0, -5), strength=1.1)
    K["watch"](f"{FACES}/kokpit.jpg", (0.165, 0.035, 0.0), (0, -18, 90), strength=1.2)
    K["mug"]((-0.27, 0.17))
    K["notebook"]((-0.27, -0.12, 0), rot_z=-6)
    K["pencil"]((-0.23, -0.18), rot_z=20)
    light_room(K)
    if RES[1] > RES[0] * 0.75:  # vyšší formát pro úvod (1600×1376)
        K["camera"]((-0.005, -0.54, 0.64), (-0.005, 0.055, 0.075), lens=50, fstop=5.6, focus=(0.02, 0.0, 0.06), res=RES)
    else:
        K["camera"]((0.0, -0.80, 0.24), (0.0, 0.04, 0.08), lens=44, fstop=5.6, focus=(0.02, 0.0, 0.06), res=RES)
    return f"{OUT}/hero.png"

def og_home(K):
    hero(K)
    K["camera"]((0.07, -0.74, 0.30), (0.07, 0.07, 0.085), lens=40, fstop=5.6, focus=(0.05, 0.0, 0.05), res=(1200, 630))
    return f"{OUT}/og-home.png"

# ---------- služby ----------
def svc_webdesign(K):
    K["desk"]("ash", wall="#ece8e1")
    K["laptop"](f"{IMG}/demo-odraz.webp", (-0.03, 0.06, 0), (0, 0, -18), angle=108, dark=True, strength=1.05)
    K["phone"](f"{IMG}/demo-odraz-phone.webp", (0.20, -0.06, 0), (0, 0, 12), strength=1.05, color="alu_dark")
    K["notebook"]((-0.30, -0.06, 0), rot_z=10, col="#c84b2a")
    K["pencil"]((-0.24, -0.15), rot_z=-30, col="#1d1d1f")
    light_room(K, side=1)
    K["camera"]((0.30, -0.62, 0.33), (0.02, 0.04, 0.07), lens=42, fstop=4.5, focus=(0.02, 0.0, 0.08), res=RES)
    return f"{OUT}/svc-webdesign.png"

def svc_aplikace(K):
    K["desk"]("oak", wall=None)
    K["tablet"](f"{IMG}/apps/fakturant-ipad.webp", (-0.07, 0.02, 0), (0, 0, -8), strength=1.05)
    K["phone"](f"{IMG}/apps/fakturant-iphone.webp", (0.13, -0.03, 0), (0, 0, 9), strength=1.05)
    K["mug"]((0.22, 0.13), col="#2f3a34")
    K["pencil"]((-0.10, -0.17), rot_z=4, col="#1d1d1f")
    light_room(K)
    K["camera"]((0.02, -0.33, 0.52), (0.03, 0.01, 0.0), lens=50, fstop=6.3, res=RES)
    return f"{OUT}/svc-aplikace.png"

def svc_animace(K):
    K["desk"]("walnut", wall="#e6e2db")
    K["laptop"](f"{SCR}/animace-screen.png", (0.0, 0.05, 0), (0, 0, 0), angle=106, strength=1.05)
    K["mug"]((0.27, 0.19), col="#f2efe9")
    K["notebook"]((-0.30, -0.04, 0), rot_z=-14, col="#e9e4d8")
    light_room(K)
    K["camera"]((-0.06, -0.66, 0.27), (0.0, 0.07, 0.10), lens=42, fstop=4.0, focus=(0.0, 0.0, 0.10), res=RES)
    return f"{OUT}/svc-animace.png"

def svc_3d(K):
    K["desk"]("ash", wall=None)
    K["paper"](f"{SCR}/pudorys.png", (-0.06, 0.03), 0.297, 0.210, rot_z=6)
    K["tablet"](f"{IMG}/apps/prostor-1.webp", (0.10, -0.03, 0.0004), (0, 0, -12), strength=1.05)
    K["pencil"]((-0.16, -0.12), rot_z=8, col="#1d1d1f")
    light_room(K)
    K["camera"]((0.03, -0.36, 0.46), (0.03, 0.0, 0.0), lens=50, fstop=6.3, res=RES)
    return f"{OUT}/svc-3d.png"

def svc_data(K):
    K["desk"]("oak", wall="#efece6")
    K["laptop"](f"{IMG}/demo-data.webp", (0.02, 0.07, 0), (0, 0, 14), angle=110, strength=1.05)
    K["phone"](f"{IMG}/demo-data-phone.webp", (-0.21, -0.01, 0), (0, 0, -10), strength=1.05)
    K["mug"]((0.32, 0.02), col="#e3ddd2")
    light_room(K)
    K["camera"]((-0.20, -0.66, 0.32), (0.0, 0.05, 0.07), lens=42, fstop=5.0, focus=(0.0, 0.02, 0.08), res=RES)
    return f"{OUT}/svc-data.png"

def svc_automatizace(K):
    K["desk"]("walnut", wall="#ece8e1")
    K["laptop"](f"{SCR}/automatizace-screen.png", (0.03, 0.06, 0), (0, 0, -22), angle=108, dark=True, strength=1.05)
    K["notebook"]((0.27, -0.02, 0), rot_z=-12, col="#2d3a35")
    K["mug"]((-0.30, 0.30), col="#f2efe9")
    light_room(K, side=1)
    K["camera"]((-0.30, -0.50, 0.28), (0.02, 0.06, 0.09), lens=46, fstop=4.5, focus=(0.0, 0.04, 0.10), res=RES)
    return f"{OUT}/svc-automatizace.png"

# ---------- karty appek ----------
import importlib.util
def _gallery():
    spec = importlib.util.spec_from_file_location("A", f"{ROOT}/studio_next_apps.py"); A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
    return A

TONES = ["oak", "ash", "walnut"]

def app_card(K, file, dev, k):
    tone = TONES[k % 3]
    K["desk"](tone, wall=None if dev != "mac" else "#ece8e1")
    img = f"{IMG}/apps/{file}.webp"
    rz = (-9, 7, -4, 11)[k % 4]
    if dev == "iphone":
        K["phone"](img, (0.0, 0.0, 0), (0, 0, rz), strength=1.05, color=("ti", "alu_dark", "alu")[k % 3])
        K["pencil"]((0.09, 0.07), rot_z=75 + rz, col=("#1d1d1f", "#e7b43a", "#c84b2a")[k % 3]) if k % 2 else None
        light_room(K, side=(-1, 1)[k % 2])
        K["camera"]((0.0, -0.16, 0.24), (0.0, 0.0, 0.0), lens=55, fstop=4.0, res=(960, 1200))
    elif dev == "ipad":
        K["tablet"](img, (0.0, 0.0, 0), (0, 0, rz), strength=1.05)
        light_room(K, side=(-1, 1)[k % 2])
        K["camera"]((0.0, -0.26, 0.40), (0.0, 0.0, 0.0), lens=55, fstop=5.6, res=(960, 1200))
    else:
        K["laptop"](img, (0.0, 0.05, 0), (0, 0, rz), angle=108, dark=bool(k % 2), strength=1.05)
        K["mug"]((0.28, 0.15), col=("#f2efe9", "#2f3a34")[k % 2])
        light_room(K, side=(-1, 1)[k % 2])
        K["camera"]((0.05, -0.56, 0.25), (0.0, 0.07, 0.10), lens=45, fstop=4.5, focus=(0.0, 0.0, 0.1), res=(1600, 1000))
    return f"{OUT}/app-{file}.png"

def app_row(K, rid, k):
    K["desk"](TONES[k % 3], wall="#ece8e1")
    K["laptop"](f"{IMG}/apps/{rid}-mac.webp", (-0.10, 0.10, 0), (0, 0, 6), angle=108, strength=1.05)
    K["tablet"](f"{IMG}/apps/{rid}-ipad.webp", (0.21, 0.02, 0), (0, 0, -16), strength=1.05)
    K["phone"](f"{IMG}/apps/{rid}-iphone.webp", (0.05, -0.12, 0), (0, 0, 8), strength=1.05)
    light_room(K, side=(-1, 1)[k % 2])
    K["camera"]((0.05, -0.80, 0.45), (0.05, 0.05, 0.07), lens=40, fstop=5.6, focus=(0.05, -0.04, 0.03), res=(1600, 1000))
    return f"{OUT}/row-{rid}.png"

# ---------- lukasochrana.cz ----------
def lo_weby(K):
    K["desk"]("walnut", wall="#e9e5de")
    K["laptop"](f"{SCR}/efl-home.png", (-0.02, 0.06, 0), (0, 0, 10), angle=108, strength=1.05)
    K["phone"](f"{SCR}/fotodesk-phone.png", (0.18, -0.10, 0), (0, 0, -12), strength=1.05)
    K["mug"]((-0.30, 0.18), col="#f2efe9")
    light_room(K)
    K["camera"]((0.04, -0.62, 0.30), (0.04, 0.03, 0.07), lens=42, fstop=4.5, focus=(0.02, 0.0, 0.08), res=(1400, 1000))
    return f"{OUT}/lo-weby.png"

def lo_dily(K):
    K["desk"]("walnut", wall="#d9d4cc", surface=K["plain_mat"]("bench", "#55524d", 0.55, 0.4, 25))
    K["brake_disc"]((-0.04, 0.03), rot=(0, 0, 0))
    K["pads"]((0.17, -0.07), rot_z=-20)
    K["oil_filter"]((0.20, 0.13))
    light_room(K, power=35, side=-1, sun=5.5, elev=28)
    K["camera"]((0.06, -0.50, 0.38), (0.05, 0.02, 0.02), lens=50, fstop=5.6, focus=(0.0, 0.0, 0.03), res=(1400, 1000))
    return f"{OUT}/lo-dily.png"


# ---------- ciferníky na zápěstí ----------
def _skin_mat(K):
    import bpy
    m = bpy.data.materials.new("skin"); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.50, 0.36, 0.28, 1)
    b.inputs["Subsurface Weight"].default_value = 1.0
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2)
    b.inputs["Subsurface Scale"].default_value = 0.0018
    b.inputs["Roughness"].default_value = 0.58
    b.inputs["Specular IOR Level"].default_value = 0.4
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 2600; n1.inputs["Detail"].default_value = 4
    v = nt.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 1400
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"; mx.inputs[1].default_value = 0.35
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"]); nt.links.new(tc.outputs["Object"], v.inputs["Vector"])
    nt.links.new(v.outputs["Distance"], mx.inputs[0]); nt.links.new(n1.outputs["Fac"], mx.inputs[2])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.12; bp.inputs["Distance"].default_value = 0.0004
    nt.links.new(mx.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    # jemná nerovnoměrnost barvy (žilky, tón)
    n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 60
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (0.40, 0.28, 0.22, 1); cr.color_ramp.elements[1].color = (0.52, 0.38, 0.30, 1)
    nt.links.new(tc.outputs["Object"], n2.inputs["Vector"]); nt.links.new(n2.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    return m

def _knit_mat():
    import bpy
    m = bpy.data.materials.new("knit"); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.045, 0.06, 0.09, 1); b.inputs["Roughness"].default_value = 0.95
    b.inputs["Sheen Weight"].default_value = 0.6
    tc = nt.nodes.new("ShaderNodeTexCoord")
    w = nt.nodes.new("ShaderNodeTexWave"); w.wave_type = "BANDS"; w.bands_direction = "Y"; w.inputs["Scale"].default_value = 260; w.inputs["Distortion"].default_value = 2
    nt.links.new(tc.outputs["Object"], w.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.5
    nt.links.new(w.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def _limb(name, prof, seg=48, flat=0.82):
    """Trubka podél X; prof = [(x, ry, rz)], spodek zploštělý, leží na stole (z>=0.003)."""
    import bpy, bmesh, math
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for x, ry, rz in prof:
        zc = rz * (1 + flat) / 2 + 0.003
        r = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            z = math.sin(a) * rz * (1 if math.sin(a) > 0 else flat)
            r.append(bm.verts.new((x, math.cos(a) * ry, zc + z)))
        rings.append(r)
    for r1, r2 in zip(rings, rings[1:]):
        for i in range(seg):
            bm.faces.new((r1[i], r1[(i + 1) % seg], r2[(i + 1) % seg], r2[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    for pl in me.polygons: pl.use_smooth = True
    o.modifiers.new("sub", "SUBSURF").levels = 2
    return o

def zapesti(K, face="kokpit"):
    K["desk"]("oak")
    K["watch"](f"{FACES}/{face}.jpg", (0, 0, 0), (0, 0, 0), strength=1.0)
    arm = _limb("arm", [(-0.32, 0.040, 0.034), (-0.20, 0.038, 0.032), (-0.10, 0.034, 0.030), (-0.03, 0.0305, 0.0285),
                        (0.0, 0.0300, 0.0283), (0.03, 0.0310, 0.0270), (0.07, 0.0400, 0.0215), (0.12, 0.0440, 0.0185), (0.20, 0.0450, 0.0170)])
    arm.data.materials.append(_skin_mat(K))
    import bpy
    ps = arm.modifiers.new("hair", "PARTICLE_SYSTEM").particle_system.settings
    ps.type = "HAIR"; ps.count = 6500; ps.hair_length = 0.0035; ps.use_advanced_hair = True
    ps.use_rotations = True; ps.rotation_mode = "NOR_TAN"; ps.phase_factor = 0
    ps.normal_factor = 0.0006; ps.tangent_factor = 0.0032; ps.factor_random = 0.0012; ps.brownian_factor = 0.0002
    ps.root_radius = 0.00004; ps.tip_radius = 0.0; ps.radius_scale = 1.0; ps.display_step = 3; ps.render_step = 3
    hm = bpy.data.materials.new("hair"); hm.use_nodes = True
    nt = hm.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"])
    hb = nt.nodes.new("ShaderNodeBsdfHairPrincipled"); hb.parametrization = "MELANIN"
    hb.inputs["Melanin"].default_value = 0.55; hb.inputs["Roughness"].default_value = 0.35
    nt.links.new(hb.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    arm.data.materials.append(hm); ps.material = 2
    sl = _limb("sleeve", [(-0.40, 0.050, 0.044), (-0.20, 0.047, 0.041), (-0.115, 0.044, 0.039), (-0.105, 0.041, 0.036)], flat=0.9)
    sl.data.materials.append(_knit_mat())
    light_room(K, power=12, sun=2.2)
    K["camera"]((0.045, -0.16, 0.25), (0.0, 0.006, 0.060), lens=80, fstop=11, focus=(0.0, 0.0, 0.068), res=RES)
    if os.environ.get("POHLED") == "celni":
        K["camera"]((0.0, -0.004, 0.30), (0.0, 0.0, 0.068), lens=110, fstop=8, focus=(0.0, 0.0, 0.068), res=RES)
    return f"{OUT}/zapesti-{face}.png"

SCENES = {"hero": hero, "og_home": og_home, "svc_webdesign": svc_webdesign, "svc_aplikace": svc_aplikace, "svc_animace": svc_animace,
          "svc_3d": svc_3d, "svc_data": svc_data, "svc_automatizace": svc_automatizace, "lo_weby": lo_weby, "lo_dily": lo_dily}


def build(name, K):
    os.makedirs(OUT, exist_ok=True)
    if name.startswith("app-"):
        A = _gallery()
        for k, g in enumerate(A.APP_GALLERY):
            if g["file"] == name[4:]:
                return app_card(K, g["file"], g["dev"], k)
    if name.startswith("row-"):
        A = _gallery()
        for k, r in enumerate(A.APP_ROWS):
            if r["id"] == name[4:]:
                return app_row(K, r["id"], k)
    if name.startswith("zapesti-"):
        return zapesti(K, name[8:])
    return SCENES[name](K)
