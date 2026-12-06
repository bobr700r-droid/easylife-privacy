"""Rendery jídel. Blender -b -P food.py -- MODE NAME OUT [W H SAMPLES]
MODE: beauty (3/4 pohled), top (shora), tray (podnos s 5 jídly shora)"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from common import *
import food_lib as F

argv = sys.argv[sys.argv.index('--') + 1:]
MODE, NAME, OUT = argv[0], argv[1], argv[2]
RW = int(argv[3]) if len(argv) > 3 else 1400
RH = int(argv[4]) if len(argv) > 4 else 1050
SAMP = int(argv[5]) if len(argv) > 5 else 128

sc = reset()
sc.cycles.samples = SAMP
sc.view_settings.exposure = -0.9
world_hdri(0.07, rot=2.4)

RADIUS = {'carbonara': 0.135, 'basilico': 0.16, 'funghi': 0.13, 'lasagne': 0.135, 'tiramisu': 0.12}


def group(objs, loc=(0, 0, 0), rotz=0.0):
    e = bpy.data.objects.new('G', None)
    sc.collection.objects.link(e)
    for o in objs:
        if o.parent is None:
            o.parent = e
    e.location = loc
    e.rotation_euler.z = rotz
    return e


def lights(top=False):
    if top:
        area_light('Soft', (-1.3, 1.1, 1.6), (0, 0, 0), 1.8, 190, (1, 0.97, 0.92))
        k = area_light('Kick', (-1.4, 1.2, 1.1), (0, 0, 0), 0.8, 30, (1, 0.93, 0.85))
        k.data.use_shadow = True
        f = area_light('Fill', (1.5, -1.3, 1.5), (0, 0, 0), 1.6, 40, (0.92, 0.95, 1))
        f.data.use_shadow = False
    else:
        area_light('Back', (-0.3, 0.45, 0.95), (0, 0, 0.02), 0.7, 60, (1, 0.94, 0.86))
        area_light('Key', (-0.7, -0.2, 0.75), (0, 0, 0.02), 0.9, 13, (1, 0.97, 0.92))
        f = area_light('Fill', (0.75, -0.6, 0.35), (0, 0, 0.02), 1.2, 6, (0.92, 0.95, 1))
        f.data.use_shadow = False
        area_light('Top', (0.6, 0.6, 1.0), (0, 0, 0), 1.0, 8)


if MODE == 'beauty':
    objs = F.DISHES[NAME]()
    R = RADIUS[NAME]
    lights()
    shadow_catcher(4, 0.0)
    el = math.radians(36 if NAME not in ('lasagne', 'tiramisu') else 26)
    az = math.radians(-90)
    d = 2.45 * R / 0.513 * (RW / RH) ** -0.15
    tgt = Vector((0, 0, 0.012 if NAME not in ('lasagne', 'tiramisu') else 0.022))
    loc = tgt + Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))) * d
    camera(loc, tgt, lens=70)
    render(OUT, RW, RH, SAMP)
elif MODE == 'top':
    objs = F.DISHES[NAME]()
    R = RADIUS[NAME]
    lights(top=True)
    shadow_catcher(4, 0.0)
    camera((0, 0, 3), (0, 0, 0), ortho=2 * R * 1.12)
    render(OUT, RW, RW, SAMP)
elif MODE == 'tray':
    TR = 0.48
    wood = F.m_wood()
    t = F.tray('Tray', TR, wood)
    order = ['carbonara', 'basilico', 'funghi', 'lasagne', 'tiramisu']
    ring = 0.295
    for i, nm in enumerate(order):
        a = math.pi / 2 + i * 2 * math.pi / 5  # 0 = nahoře (12 h), po směru proti hodinkám
        objs = F.DISHES[nm]()
        g = group(objs, (ring * math.cos(a), ring * math.sin(a), 0.0335), a - math.pi / 2)
    lights(top=True)
    camera((0, 0, 4), (0, 0, 0), ortho=2 * TR * 1.04)
    render(OUT, RW, RW, SAMP)
elif MODE == 'ing':
    objs = F.INGS[NAME]()
    g = group(objs)
    g.rotation_euler = (0.35, -0.2, 0.6)
    bpy.context.view_layer.update()
    from mathutils import Vector as V
    mins = V((1e9, 1e9, 1e9)); maxs = V((-1e9, -1e9, -1e9))
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ V(c)
            mins = V(map(min, mins, w)); maxs = V(map(max, maxs, w))
    ctr = (mins + maxs) / 2
    size = max((maxs - mins).length, 0.02)
    g.location = -ctr
    area_light('Key', (-0.4, -0.3, 0.6), (0, 0, 0), 0.5, 9, (1, 0.97, 0.92))
    r = area_light('Rim', (0.3, 0.5, 0.3), (0, 0, 0), 0.4, 7)
    f = area_light('Fill', (0.5, -0.5, 0.1), (0, 0, 0), 0.6, 2.5, (0.92, 0.95, 1)); f.data.use_shadow = False
    camera((0, -1.0, 0.25), (0, 0, 0), lens=70)
    cam = sc.camera
    cam.data.lens = 36 * 1.03 / (size * 1.25)
    render(OUT, RW, RW, SAMP)
