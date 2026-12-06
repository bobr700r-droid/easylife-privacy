"""Odraz Vlna 01 – běžecká bota modelovaná skriptem (Blender 5, Cycles).
Použití: Blender -b -P shoe.py -- MODE COLOR OUT [W H SAMPLES FRAMES ANGLE ONLY]
ONLY (turntable): all | odd – jen liché snímky (zdvojnásobení hustoty: sudé = snímky poloviční sekvence)
MODE: still | turntable | explode
"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector
from common import *

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
MODE = argv[0] if argv else 'still'
COLOR = argv[1] if len(argv) > 1 else 'lava'
OUT = argv[2] if len(argv) > 2 else '/tmp/shoe.png'
RW = int(argv[3]) if len(argv) > 3 else 1200
RH = int(argv[4]) if len(argv) > 4 else 800
SAMP = int(argv[5]) if len(argv) > 5 else 96
FRAMES = int(argv[6]) if len(argv) > 6 else 48
ANGLE = float(argv[7]) if len(argv) > 7 else -28.0
ONLY = argv[8] if len(argv) > 8 else 'all'


def hx(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


# upper, accent (pata/vlna), accent2 (tkaničky a lem), midsole, outsole, lining
PALETTE = {
    'lava':   dict(up='#E8401F', acc='#2A2733', acc2='#FFD23F', mid='#F7F2E8', out='#2A2733', lace='#FFF8EE', lin='#2A2733'),
    'led':    dict(up='#2F7FE0', acc='#0F2A4A', acc2='#FFFFFF', mid='#FFFFFF', out='#0F2A4A', lace='#FFFFFF', lin='#0F2A4A'),
    'mech':   dict(up='#3F8F3C', acc='#1F3A22', acc2='#F4EE7A', mid='#F3EFDF', out='#1F3A22', lace='#F6F3E4', lin='#1F3A22'),
    'pulnoc': dict(up='#4B3BB0', acc='#17122F', acc2='#FF5FA2', mid='#EDE9FF', out='#17122F', lace='#FF8DC0', lin='#17122F'),
    'citron': dict(up='#FFCC00', acc='#26222A', acc2='#FF4F79', mid='#FFFFFF', out='#26222A', lace='#FFFFFF', lin='#26222A'),
}
P = {k: hx(v) for k, v in PALETTE[COLOR].items()}

L = 0.29  # délka


def catmull(pts, x):
    xs = [p[0] for p in pts]
    if x <= xs[0]:
        return pts[0][1]
    if x >= xs[-1]:
        return pts[-1][1]
    for i in range(len(pts) - 1):
        if xs[i] <= x <= xs[i + 1]:
            break
    p0 = pts[max(i - 1, 0)][1]; p1 = pts[i][1]; p2 = pts[i + 1][1]; p3 = pts[min(i + 2, len(pts) - 1)][1]
    t = (x - xs[i]) / (xs[i + 1] - xs[i])
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)


W_PTS = [(0, .0345), (.05, .0355), (.12, .036), (.17, .040), (.21, .046), (.25, .0495), (.29, .049)]
H_PTS = [(0, .098), (.08, .100), (.14, .096), (.18, .084), (.215, .064), (.25, .049), (.29, .040)]


def zb(x):  # spodek podešve (toe spring + zkosení paty)
    return 0.024 * smoothstep(0.19, 0.30, x) ** 1.7 + 0.005 * smoothstep(0.035, -0.01, x) ** 2


def thick(x):
    return lerp(0.036, 0.025, smoothstep(0.06, 0.20, x)) * (1 - 0.28 * smoothstep(0.24, 0.30, x))


def zs(x):
    return zb(x) + thick(x)


def z0(x):
    return zs(x) - 0.004


def cy(x):
    return 0.006 * smoothstep(0.12, 0.27, x) - 0.002


def exps(x):
    f = smoothstep(0.35 * L, 0.7 * L, x)
    return lerp(0.42, 0.62, f), lerp(0.13, 0.85, f)


NSE = 2.7  # superelipsa průřezu


def surf(phi, th, off=0.0):
    """Povrch svršku (bez otvoru). phi 0 = pata, pi = špička; th 0 = mediální spodek, pi = laterální spodek."""
    x = L / 2 - L / 2 * math.cos(phi)
    pw, ph = exps(x)
    s = max(math.sin(phi), 0.0)
    W = catmull(W_PTS, x) * s ** pw
    H = catmull(H_PTS, x) * s ** ph
    c, sn = math.cos(th), math.sin(th)
    yy = W * math.copysign(abs(c) ** (2 / NSE), c)
    zz = H * abs(sn) ** (2 / NSE)
    # lehké vyboulení boků nad podešví
    yy *= 1 + 0.05 * math.sin(min(abs(sn), 1) * math.pi) * (1 - abs(sn))
    # špička: vrch ustupuje dozadu
    if x > 0.2:
        x -= 0.012 * smoothstep(0.2, 0.29, x) * (zz / max(H, 1e-6)) ** 2
    return Vector((x, cy(x) + yy, z0(x) + zz))


def snorm(phi, th):
    e = 1e-3
    a = surf(min(phi + e, math.pi - 1e-4), th) - surf(max(phi - e, 1e-4), th)
    b = surf(phi, th + e) - surf(phi, th - e)
    n = a.cross(b)
    if n.length < 1e-9:
        return Vector((0, 0, 1))
    n.normalize()
    return -n


def alpha_open(x):
    """Poloviční úhel otvoru (límec + štěrbina pro tkaničky); 0 = zavřeno."""
    if x < 0.006 or x > 0.212:
        return 0.0
    pts = [(0.006, 0.25), (0.018, 0.95), (0.03, 1.08), (0.095, 1.08), (0.118, 0.62), (0.132, 0.34), (0.2, 0.30), (0.212, 0.16)]
    return catmull(pts, x)


def x_of(phi):
    return L / 2 - L / 2 * math.cos(phi)


def phi_of(x):
    return math.acos(max(-1, min(1, 1 - 2 * x / L)))


# ---------- scéna ----------
sc = reset()
sc.cycles.samples = SAMP
world_hdri(0.28, rot=1.2)

root = bpy.data.objects.new('ShoeRoot', None)
sc.collection.objects.link(root)
root.location = (L / 2, 0, 0)
bpy.context.view_layer.update()


def parent(ob):
    ob.parent = root
    ob.matrix_parent_inverse = root.matrix_world.inverted()
    return ob


# ---------- materiály ----------
def mat_knit():
    m, nt, b = new_mat('Knit')
    tc = node(nt, 'ShaderNodeTexCoord')
    sep = node(nt, 'ShaderNodeSeparateXYZ')
    link(nt, tc.outputs['Object'], sep.inputs[0])
    # pletenina: dvě sady vln (řádky + sloupky) s deformací
    w1 = node(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z')
    w1.inputs['Scale'].default_value = 520
    w1.inputs['Distortion'].default_value = 1.6
    w1.inputs['Detail'].default_value = 1.0
    link(nt, tc.outputs['Object'], w1.inputs['Vector'])
    w2 = node(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='X')
    w2.inputs['Scale'].default_value = 360
    w2.inputs['Distortion'].default_value = 3.0
    link(nt, tc.outputs['Object'], w2.inputs['Vector'])
    mul = node(nt, 'ShaderNodeMath', operation='MULTIPLY')
    link(nt, w1.outputs['Fac'], mul.inputs[0]); link(nt, w2.outputs['Fac'], mul.inputs[1])
    # perforovaná zóna na špičce (voronoi díry)
    vor = node(nt, 'ShaderNodeTexVoronoi', feature='F1')
    vor.inputs['Scale'].default_value = 230
    vor.inputs['Randomness'].default_value = 0.0
    link(nt, tc.outputs['Object'], vor.inputs['Vector'])
    holes = node(nt, 'ShaderNodeMath', operation='GREATER_THAN'); holes.inputs[1].default_value = 0.24
    link(nt, vor.outputs['Distance'], holes.inputs[0])
    toe = node(nt, 'ShaderNodeMapRange'); toe.inputs['From Min'].default_value = 0.205; toe.inputs['From Max'].default_value = 0.215
    link(nt, sep.outputs['X'], toe.inputs['Value'])
    inv = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1
    link(nt, holes.outputs[0], inv.inputs[1])
    hole_m = node(nt, 'ShaderNodeMath', operation='MULTIPLY')
    link(nt, inv.outputs[0], hole_m.inputs[0]); link(nt, toe.outputs['Result'], hole_m.inputs[1])
    # barva
    base = P['up']
    dark = tuple(c * 0.55 for c in base)
    cr = ramp(nt, [(0.0, dark), (0.55, base), (1.0, tuple(min(1, c * 1.12) for c in base))])
    link(nt, mul.outputs[0], cr.inputs['Fac'])
    holecol = node(nt, 'ShaderNodeMix', data_type='RGBA')
    holecol.inputs['B'].default_value = (*tuple(c * 0.25 for c in base), 1)
    link(nt, hole_m.outputs[0], holecol.inputs['Factor'])
    link(nt, cr.outputs['Color'], holecol.inputs['A'])
    # masky: pata (TPU), vlna (logo)
    # pata: z + 0.42x < 0.083
    hz = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); hz.inputs[1].default_value = 0.5; hz.inputs[2].default_value = 0
    link(nt, sep.outputs['X'], hz.inputs[0]);
    hsum = node(nt, 'ShaderNodeMath', operation='ADD')
    link(nt, hz.outputs[0], hsum.inputs[0]); link(nt, sep.outputs['Z'], hsum.inputs[1])
    heel = node(nt, 'ShaderNodeMapRange'); heel.inputs['From Min'].default_value = 0.0705; heel.inputs['From Max'].default_value = 0.0695
    link(nt, hsum.outputs[0], heel.inputs['Value'])
    # vlna: |z - (0.062 + 0.009 sin(2pi (x-0.05)/0.13) - 0.07(x-0.06))| < hw,  x v <0.06, 0.225>
    s1 = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); s1.inputs[1].default_value = 2 * math.pi / 0.13; s1.inputs[2].default_value = -0.05 * 2 * math.pi / 0.13
    link(nt, sep.outputs['X'], s1.inputs[0])
    s2 = node(nt, 'ShaderNodeMath', operation='SINE'); link(nt, s1.outputs[0], s2.inputs[0])
    s3 = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); s3.inputs[1].default_value = 0.008; link(nt, s2.outputs[0], s3.inputs[0])
    lin = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); lin.inputs[1].default_value = -0.12; lin.inputs[2].default_value = 0.066 + 0.12 * 0.06
    link(nt, sep.outputs['X'], lin.inputs[0])
    link(nt, lin.outputs[0], s3.inputs[2])
    dz = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); link(nt, sep.outputs['Z'], dz.inputs[0]); link(nt, s3.outputs[0], dz.inputs[1])
    adz = node(nt, 'ShaderNodeMath', operation='ABSOLUTE'); link(nt, dz.outputs[0], adz.inputs[0])
    # šířka pásu: hw = 0.0042 * sin(pi*(x-0.06)/0.165)
    t1 = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); t1.inputs[1].default_value = math.pi / 0.165; t1.inputs[2].default_value = -0.06 * math.pi / 0.165
    link(nt, sep.outputs['X'], t1.inputs[0])
    t2 = node(nt, 'ShaderNodeMath', operation='SINE'); link(nt, t1.outputs[0], t2.inputs[0])
    t3 = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); t3.inputs[1].default_value = 0.0046; link(nt, t2.outputs[0], t3.inputs[0])
    wv = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); link(nt, t3.outputs[0], wv.inputs[0]); link(nt, adz.outputs[0], wv.inputs[1])
    wave = node(nt, 'ShaderNodeMapRange'); wave.inputs['From Min'].default_value = 0.0; wave.inputs['From Max'].default_value = 0.0004
    link(nt, wv.outputs[0], wave.inputs['Value'])
    xin = node(nt, 'ShaderNodeMapRange'); xin.inputs['From Min'].default_value = 0.058; xin.inputs['From Max'].default_value = 0.062
    link(nt, sep.outputs['X'], xin.inputs['Value'])
    xin2 = node(nt, 'ShaderNodeMapRange'); xin2.inputs['From Min'].default_value = 0.227; xin2.inputs['From Max'].default_value = 0.223
    link(nt, sep.outputs['X'], xin2.inputs['Value'])
    wm = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); link(nt, wave.outputs['Result'], wm.inputs[0]); link(nt, xin.outputs['Result'], wm.inputs[1])
    wm2 = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); link(nt, wm.outputs[0], wm2.inputs[0]); link(nt, xin2.outputs['Result'], wm2.inputs[1])
    # barvy vrstev
    c_heel = node(nt, 'ShaderNodeMix', data_type='RGBA'); c_heel.inputs['B'].default_value = (*P['acc'], 1)
    link(nt, heel.outputs['Result'], c_heel.inputs['Factor']); link(nt, holecol.outputs['Result'], c_heel.inputs['A'])
    c_wave = node(nt, 'ShaderNodeMix', data_type='RGBA'); c_wave.inputs['B'].default_value = (*P['acc2'], 1)
    link(nt, wm2.outputs[0], c_wave.inputs['Factor']); link(nt, c_heel.outputs['Result'], c_wave.inputs['A'])
    link(nt, c_wave.outputs['Result'], b.inputs['Base Color'])
    # drsnost: pletenina 0.75, TPU 0.28, vlna 0.2
    over = node(nt, 'ShaderNodeMath', operation='MAXIMUM'); link(nt, heel.outputs['Result'], over.inputs[0]); link(nt, wm2.outputs[0], over.inputs[1])
    rgh = node(nt, 'ShaderNodeMapRange'); rgh.inputs['To Min'].default_value = 0.78; rgh.inputs['To Max'].default_value = 0.26
    link(nt, over.outputs[0], rgh.inputs['Value']); link(nt, rgh.outputs['Result'], b.inputs['Roughness'])
    shn = node(nt, 'ShaderNodeMapRange'); shn.inputs['To Min'].default_value = 0.22; shn.inputs['To Max'].default_value = 0.0
    link(nt, over.outputs[0], shn.inputs['Value']); link(nt, shn.outputs['Result'], b.inputs['Sheen Weight'])
    setp(b, sheen_rough=0.4, coat=0.0, spec=0.35)
    b.inputs['Sheen Tint'].default_value = (*tuple(min(1, c * 1.6 + 0.2) for c in P['up']), 1)
    # bump: pletenina jen mimo překryvy, hrana překryvu vystouplá
    inv_o = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); inv_o.inputs[0].default_value = 1; link(nt, over.outputs[0], inv_o.inputs[1])
    kb = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); link(nt, mul.outputs[0], kb.inputs[0]); link(nt, inv_o.outputs[0], kb.inputs[1])
    kb2 = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); kb2.inputs[1].default_value = 0.35
    link(nt, hole_m.outputs[0], kb2.inputs[0])
    kb3 = node(nt, 'ShaderNodeMath', operation='SUBTRACT'); link(nt, kb.outputs[0], kb3.inputs[0]); link(nt, kb2.outputs[0], kb3.inputs[1])
    kb2.inputs[2].default_value = 0
    hsum2 = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); hsum2.inputs[1].default_value = 1.4
    link(nt, over.outputs[0], hsum2.inputs[0]); link(nt, kb3.outputs[0], hsum2.inputs[2])
    bump_chain(nt, b, hsum2.outputs[0], strength=0.8, distance=0.0008)
    return m


def mat_simple(name, col, rough=0.5, sss=0.0, coat=0.0, sheen=0.0, bump=None):
    m, nt, b = new_mat(name)
    setp(b, base=col, rough=rough)
    if sss:
        setp(b, sss=sss, sss_scale=0.003)
    if coat:
        setp(b, coat=coat, coat_rough=0.15)
    if sheen:
        setp(b, sheen=sheen, sheen_rough=0.5)
    if bump:
        kind, scale, strength, dist = bump
        tc = node(nt, 'ShaderNodeTexCoord')
        if kind == 'noise':
            t = node(nt, 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 8
            link(nt, tc.outputs['Object'], t.inputs['Vector']); h = t.outputs['Fac']
        elif kind == 'weave':
            t = node(nt, 'ShaderNodeTexWave', wave_type='RINGS'); t.inputs['Scale'].default_value = scale; t.inputs['Distortion'].default_value = 2
            link(nt, tc.outputs['Object'], t.inputs['Vector']); h = t.outputs['Fac']
        bump_chain(nt, b, h, strength, dist)
    return m


def mat_mid():
    m, nt, b = new_mat('Midsole')
    setp(b, base=P['mid'], rough=0.58, sss=0.08, sss_scale=0.004)
    tc = node(nt, 'ShaderNodeTexCoord')
    sep = node(nt, 'ShaderNodeSeparateXYZ'); link(nt, tc.outputs['Object'], sep.inputs[0])
    # sochařské vlny po boku mezipodešve
    wv = node(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z')
    wv.inputs['Scale'].default_value = 34; wv.inputs['Distortion'].default_value = 2.2; wv.inputs['Detail Scale'].default_value = 0.6
    link(nt, tc.outputs['Object'], wv.inputs['Vector'])
    sh = node(nt, 'ShaderNodeMapRange'); sh.inputs['From Min'].default_value = 0.35; sh.inputs['From Max'].default_value = 0.9
    link(nt, wv.outputs['Fac'], sh.inputs['Value'])
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 4
    link(nt, tc.outputs['Object'], nz.inputs['Vector'])
    add = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); add.inputs[1].default_value = 0.08
    link(nt, nz.outputs['Fac'], add.inputs[0]); link(nt, sh.outputs['Result'], add.inputs[2])
    # jemné stínování drážek
    cr = ramp(nt, [(0.0, tuple(c * 0.86 for c in P['mid'])), (0.5, P['mid']), (1.0, P['mid'])])
    link(nt, sh.outputs['Result'], cr.inputs['Fac'])
    # okénko „Pružina“ v patě: elipsa ((x-0.06)/0.042)^2 + ((z-0.019)/0.0062)^2 < 1
    ex = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); ex.inputs[1].default_value = 1 / 0.042; ex.inputs[2].default_value = -0.06 / 0.042
    link(nt, sep.outputs['X'], ex.inputs[0])
    ez = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); ez.inputs[1].default_value = 1 / 0.0062; ez.inputs[2].default_value = -0.0185 / 0.0062
    link(nt, sep.outputs['Z'], ez.inputs[0])
    vv = node(nt, 'ShaderNodeVectorMath', operation='LENGTH')
    cmb = node(nt, 'ShaderNodeCombineXYZ'); link(nt, ex.outputs[0], cmb.inputs['X']); link(nt, ez.outputs[0], cmb.inputs['Y'])
    link(nt, cmb.outputs[0], vv.inputs[0])
    pod = node(nt, 'ShaderNodeMapRange'); pod.inputs['From Min'].default_value = 1.0; pod.inputs['From Max'].default_value = 0.96
    link(nt, vv.outputs['Value'], pod.inputs['Value'])
    mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs['B'].default_value = (*P['acc2'], 1)
    link(nt, pod.outputs['Result'], mx.inputs['Factor']); link(nt, cr.outputs['Color'], mx.inputs['A'])
    link(nt, mx.outputs['Result'], b.inputs['Base Color'])
    rr = node(nt, 'ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.58; rr.inputs['To Max'].default_value = 0.22
    link(nt, pod.outputs['Result'], rr.inputs['Value']); link(nt, rr.outputs['Result'], b.inputs['Roughness'])
    # okénko zapuštěné o kousek
    sub = node(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); sub.inputs[1].default_value = -0.6
    link(nt, pod.outputs['Result'], sub.inputs[0]); link(nt, add.outputs[0], sub.inputs[2])
    add = sub
    bump_chain(nt, b, add.outputs[0], 0.35, 0.0012)
    return m


def mat_out():
    m, nt, b = new_mat('Outsole')
    setp(b, base=P['out'], rough=0.7)
    tc = node(nt, 'ShaderNodeTexCoord')
    v = node(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = 90
    link(nt, tc.outputs['Object'], v.inputs['Vector'])
    bump_chain(nt, b, v.outputs['Distance'], 0.6, 0.002)
    return m


M_KNIT = mat_knit()
M_LIN = mat_simple('Lining', P['lin'], rough=0.85, sheen=0.5, bump=('noise', 1500, 0.2, 0.0003))
M_COLLAR = mat_simple('Collar', tuple(c * 0.55 for c in P['acc']), rough=0.7, sheen=0.6, bump=('noise', 2000, 0.25, 0.0003))
M_MID = mat_mid()
M_OUT = mat_out()
M_LACE = mat_simple('Lace', P['lace'], rough=0.65, sheen=0.5, bump=('weave', 900, 0.4, 0.0003))
M_TONGUE = mat_simple('Tongue', tuple(c * 0.6 for c in P['acc']), rough=0.8, sheen=0.5, bump=('noise', 1400, 0.3, 0.0004))
M_TAB = mat_simple('Tab', P['acc2'], rough=0.55, sheen=0.3)
M_AGLET = mat_simple('Aglet', P['acc'], rough=0.25, coat=0.5)


# ---------- svršek ----------
NPHI, NTH, K = 120, 72, 24


def theta_rows(a):
    """Rozložení řádků: 0..K -> [0, pi/2-a], K..NTH-K -> otvor, NTH-K..NTH -> [pi/2+a, pi]."""
    a = max(a, 0.12)
    rows = []
    for j in range(NTH + 1):
        if j <= K:
            rows.append((math.pi / 2 - a) * (j / K))
        elif j <= NTH - K:
            rows.append(math.pi / 2 - a + 2 * a * (j - K) / (NTH - 2 * K))
        else:
            rows.append(math.pi / 2 + a + (math.pi / 2 - a) * (j - (NTH - K)) / K)
    return rows


phis = [math.pi * i / NPHI for i in range(NPHI + 1)]
pts, opened = [], []
for ph in phis:
    x = x_of(ph)
    a = alpha_open(x)
    rows = theta_rows(a)
    pts.append([surf(ph, th) for th in rows])
    opened.append(a > 0.001)

bm, verts, faces = grid_mesh('Upper', pts)
kill = []
for (i, j), f in faces:
    if K <= j < NTH - K and opened[i] and opened[min(i + 1, NPHI)]:
        kill.append(f)
bmesh.ops.delete(bm, geom=kill, context='FACES')
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
# hrana otvoru – uspořádané body pro lem
bm.verts.ensure_lookup_table()
upper = obj_from_bm(bm, 'Upper', M_KNIT)
upper.data.materials.append(M_LIN)
upper.data.materials.append(M_COLLAR)
add_mod(upper, 'SOLIDIFY', thickness=0.0028, offset=-1, use_even_offset=True, material_offset=1, material_offset_rim=2)
subsurf(upper, 2)
parent(upper)

# lem otvoru (polstrovaný límec + lemování štěrbiny)
open_cols = [i for i in range(NPHI + 1) if opened[i]]
left, right = [], []
for i in open_cols:
    ph = phis[i]
    x = x_of(ph)
    rows = theta_rows(alpha_open(x))
    left.append((ph, rows[K]))
    right.append((ph, rows[NTH - K]))
loop = left + list(reversed(right))


def rim_radius(x):
    return lerp(0.0062, 0.0026, smoothstep(0.095, 0.13, x))


cu = bpy.data.curves.new('Rim', 'CURVE')
cu.dimensions = '3D'
cu.bevel_depth = 1.0
cu.bevel_resolution = 6
cu.use_fill_caps = True
sp = cu.splines.new('POLY')
sp.points.add(len(loop) - 1)
for p, (ph, th) in zip(sp.points, loop):
    x = x_of(ph)
    n = snorm(ph, th)
    q = surf(ph, th) - n * 0.0012
    p.co = (*q, 1)
    p.radius = rim_radius(x)
sp.use_cyclic_u = True
rim = bpy.data.objects.new('Rim', cu)
sc.collection.objects.link(rim)
cu.materials.append(M_COLLAR)
add_mod(rim, 'SMOOTH', factor=0.8, iterations=6)
parent(rim)

# jazyk
tpts = []
NS, NW = 40, 16
for i in range(NS + 1):
    s = i / NS
    x = lerp(0.214, 0.104, s)
    ph = phi_of(x)
    a = alpha_open(x) if alpha_open(x) > 0 else 0.3
    a = min(a, 0.34) + 0.30
    row = []
    rise = smoothstep(0.62, 1.0, s)
    for j in range(NW + 1):
        u = j / NW
        th = math.pi / 2 - a + 2 * a * u
        if rise > 0:
            th = math.pi / 2 + (th - math.pi / 2) * (1 - 0.12 * rise)
        p = surf(ph, th) - snorm(ph, th) * 0.0035
        p.z += 0.011 * rise ** 1.4
        p.x -= 0.013 * rise ** 1.2
        # zaoblení horního konce
        if s > 0.92:
            k = (s - 0.92) / 0.08
            p = p.lerp(surf(ph, math.pi / 2) - snorm(ph, math.pi / 2) * 0.0035 + Vector((-0.013 * rise ** 1.2, 0, 0.011 * rise ** 1.4)), k * (abs(u - 0.5) * 2) ** 2 * 0.6)
        row.append(p)
    tpts.append(row)
bm, _, _ = grid_mesh('Tongue', tpts)
tongue = obj_from_bm(bm, 'Tongue', M_TONGUE)
add_mod(tongue, 'SOLIDIFY', thickness=0.0045, offset=0, use_even_offset=True)
subsurf(tongue, 2)
parent(tongue)

# poutko na patě – pásek po zadní ose přes hranu límce
tab_rows = []
NT = 24
for i in range(NT + 1):
    t = i / NT
    if t < 0.7:
        ph = lerp(phi_of(0.0004), phi_of(0.0062), t / 0.7)
        p = surf(ph, math.pi / 2) + snorm(ph, math.pi / 2) * 0.0026
    else:
        k = (t - 0.7) / 0.3
        ph = phi_of(0.0062)
        p = surf(ph, math.pi / 2) + snorm(ph, math.pi / 2) * 0.0026 + Vector((-0.004 * k, 0, 0.013 * k))
    tab_rows.append([p + Vector((0, -0.0065, 0)), p, p + Vector((0, 0.0065, 0))])
bm2, _, _ = grid_mesh('Tab', tab_rows)
tabo = obj_from_bm(bm2, 'Tab', M_TAB)
add_mod(tabo, 'SOLIDIFY', thickness=0.0022, offset=0)
add_mod(tabo, 'BEVEL', width=0.0007, segments=3)
subsurf(tabo, 1)
parent(tabo)

# tkaničky
eyes = [0.136 + (0.198 - 0.136) * k / 5 for k in range(6)]


def eye_pt(x, side):
    a = alpha_open(x)
    th = math.pi / 2 - a - 0.10 if side < 0 else math.pi / 2 + a + 0.10
    return phi_of(x), th


def lace_curve(name, segs, radius=0.0019):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = radius; cu.bevel_resolution = 4; cu.use_fill_caps = True
    for seg in segs:
        sp = cu.splines.new('POLY')
        sp.points.add(len(seg) - 1)
        for p, q in zip(sp.points, seg):
            p.co = (*q, 1)
    ob = bpy.data.objects.new(name, cu)
    sc.collection.objects.link(ob)
    cu.materials.append(M_LACE)
    ob.scale = (1, 1, 1)
    return ob


segs = []
for k in range(5):
    for side, lift in ((-1, 0.0), (1, 0.0016)):
        phA, thA = eye_pt(eyes[k], side)
        phB, thB = eye_pt(eyes[k + 1], -side)
        seg = []
        for t in [i / 14 for i in range(15)]:
            ph = lerp(phA, phB, t); th = lerp(thA, thB, t)
            n = snorm(ph, th)
            arch = math.sin(math.pi * t)
            seg.append(surf(ph, th) + n * (0.0012 + 0.0036 * arch ** 0.6 + lift * arch))
        segs.append(seg)
# rovná příčka vpředu
phA, thA = eye_pt(eyes[5], -1); phB, thB = eye_pt(eyes[5], 1)
seg = []
for t in [i / 14 for i in range(15)]:
    ph = lerp(phA, phB, t); th = lerp(thA, thB, t)
    seg.append(surf(ph, th) + snorm(ph, th) * (0.0012 + 0.003 * math.sin(math.pi * t) ** 0.6))
segs.append(seg)
# mašle: dvě smyčky a dva konce
phC, thC = phi_of(eyes[0] - 0.002), math.pi / 2
C = surf(phC, thC) + snorm(phC, thC) * 0.007
for side in (-1, 1):
    loopseg = []
    for i in range(25):
        t = i / 24 * 2 * math.pi
        lx = 0.020 * (1 - math.cos(t)) / 2 + 0.003
        ly = side * (0.012 * math.sin(t) * 0.6 + 0.016 * (1 - math.cos(t)) / 2)
        lz = 0.004 * math.sin(t / 2) + 0.002 * (1 - math.cos(t))
        ph = phi_of(min(0.21, C.x + lx * 0.9))
        th = math.pi / 2 + side * min(1.2, abs(ly) / 0.04) * (-1)
        base = surf(ph, th) + snorm(ph, th) * (0.0055 + lz)
        loopseg.append(base)
    segs.append(loopseg)
    endseg = []
    for i in range(16):
        t = i / 15
        ph = phi_of(lerp(C.x, C.x - 0.016, t))
        th = math.pi / 2 - side * lerp(0.05, 1.15, t)
        endseg.append(surf(ph, th) + snorm(ph, th) * (0.0045 - 0.0015 * t))
    segs.append(endseg)
laces = lace_curve('Laces', segs)
add_mod(laces, 'SMOOTH', factor=0.5, iterations=2)
parent(laces)

# ---------- mezipodešev a podešev ----------
def sole_loft(name, x0, x1, ztop, zbot, grow, nring=56, nphi=110, n=5.0, flare=0.05, mat=None, lip=0.0, grooves=False):
    rows = []
    for i in range(nphi + 1):
        ph = math.pi * i / nphi
        x = x0 + (x1 - x0) * (1 - math.cos(ph)) / 2
        xu = min(max(x, 0.0), L)
        pw, _ = exps(xu)
        s = max(math.sin(ph), 0)
        W = (catmull(W_PTS, xu) * 1.0 + grow) * s ** (pw * 0.8)
        zt, zbb = ztop(xu), zbot(xu)
        zm = (zt + zbb) / 2
        hh = (zt - zbb) / 2 * s ** 0.16
        ring = []
        for j in range(nring):
            t = 2 * math.pi * j / nring
            c, sn = math.cos(t), math.sin(t)
            yy = W * math.copysign(abs(c) ** (2 / n), c)
            zz = hh * math.copysign(abs(sn) ** (2 / n), sn)
            yy *= 1 + flare * (-zz / max(hh, 1e-6))
            if grooves:
                zg = zm + 0.0045 * math.sin(2 * math.pi * (xu - 0.02) / 0.11) - 0.002
                for off in (0.0, 0.0075):
                    d = abs(zm + zz - (zg + off - 0.004 * smoothstep(0.1, 0.25, xu)))
                    if d < 0.0022 and abs(c) > 0.2:
                        yy -= math.copysign(0.0013 * (1 - (d / 0.0022) ** 2) * min(1, abs(yy) / 0.02), yy)
            ring.append(Vector((x, cy(xu) + yy, zm + zz)))
        rows.append(ring)
    bm, _, _ = grid_mesh(name, rows, closed_u=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    ob = obj_from_bm(bm, name, mat)
    subsurf(ob, 2)
    return parent(ob)


mid = sole_loft('Midsole', -0.007, L + 0.005, lambda x: zs(x) + 0.0015 + 0.007 * smoothstep(0.255, 0.292, x) + 0.006 * smoothstep(0.03, -0.005, x), lambda x: zb(x) + 0.0025, 0.0065, mat=M_MID, flare=0.07, nring=120, nphi=160, grooves=True, n=4.2)
outs = sole_loft('Outsole', -0.005, L + 0.003, lambda x: zb(x) + 0.0035, lambda x: zb(x), 0.0058, mat=M_OUT, n=4.0, flare=0.0)

# ---------- světla, kamera ----------
area_light('Key', (0.05, -0.45, 0.85), (L / 2, 0, 0.05), 1.4, 26, (1, 0.97, 0.93))
fl = area_light('Fill', (0.75, -0.45, 0.25), (L / 2, 0, 0.05), 1.2, 9, (0.93, 0.96, 1)); fl.data.use_shadow = False
rl = area_light('Rim', (L / 2 + 0.1, 0.7, 0.45), (L / 2, 0, 0.06), 0.6, 26); rl.data.use_shadow = False
area_light('Top', (L / 2, 0, 0.9), (L / 2, 0, 0), 1.0, 10)
SC = shadow_catcher(3, 0.0)
SC.hide_render = True

cam_dist = 0.66
el = math.radians(13)
camloc = (L / 2, -cam_dist * math.cos(el), 0.07 + cam_dist * math.sin(el))
cam = camera(camloc, (L / 2, 0, 0.058), lens=50)

sc.render.resolution_x, sc.render.resolution_y = RW, RH

for ob in sc.objects:
    pass

if MODE == 'still':
    root.rotation_euler.z = math.radians(ANGLE)
    render(OUT, RW, RH, SAMP)
elif MODE == 'turntable':
    os.makedirs(OUT, exist_ok=True)
    for f in range(FRAMES):
        if ONLY == 'odd' and f % 2 == 0:
            continue
        root.rotation_euler.z = math.radians(ANGLE) + 2 * math.pi * f / FRAMES
        sc.render.filepath = os.path.join(OUT, '%02d.png' % f)
        bpy.ops.render.render(write_still=True)
elif MODE == 'explode':
    os.makedirs(OUT, exist_ok=True)
    root.rotation_euler.z = math.radians(ANGLE)
    groups = {
        'laces': ['Laces'],
        'upper': ['Upper', 'Rim', 'Tongue', 'Tab'],
        'mid': ['Midsole'],
        'out': ['Outsole'],
    }
    SC.hide_render = True
    allobs = [o for o in sc.objects if o.parent == root]
    for g, names in groups.items():
        for o in allobs:
            o.hide_render = o.name not in names
        sc.render.filepath = os.path.join(OUT, g + '.png')
        bpy.ops.render.render(write_still=True)
