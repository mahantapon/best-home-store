# โลโก้ 3 มิติ best home คลังสินค้า — เรนเดอร์แยกชั้นเพื่อให้ขยับบนเว็บได้
# รัน: Blender -b --factory-startup -P tools/logo3d.py -- <โฟลเดอร์ผลลัพธ์> <ชั้น|each|all|spin> <กว้าง px> <samples>
# แล้วรัน python3 tools/logo3d-pack.py <โฟลเดอร์ผลลัพธ์> เพื่อย่อเป็น images/logo/*.webp
import bpy, math, sys
from mathutils import Vector
out, want, width, samples = sys.argv[sys.argv.index('--') + 1:][:4]
width, samples = int(width), int(samples)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(name, hexc, rough=.38, coat=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(hexc); b.inputs['Roughness'].default_value = rough
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = coat
    return m
Y, K, W, C, S = mat('y', '#FBC916'), mat('k', '#23272E', .35, .4), mat('w', '#F3EDE4', .5), mat('card', '#D9A871', .7, 0), mat('s', '#59616C', .3, .5)
CD = mat('card2', '#B98550', .75, 0)
layers = {}
def add(o, layer, m, bevel=0, seg=4, smooth=True):
    if m: o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35)
        b.harden_normals = False
    if smooth and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    layers.setdefault(layer, []).append(o)
    return o
def prism(pts, y0, y1, shear=(0, 0), name='p'):
    n = len(pts)
    a = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    if a < 0: pts = pts[::-1]
    v = [(x, y0, z) for x, z in pts] + [(x + shear[0], y1, z + shear[1]) for x, z in pts]
    f = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def group(objs, loc, rot, scale=1):
    e = bpy.data.objects.new('e', None); sc.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = loc; e.rotation_euler = [math.radians(r) for r in rot]; e.scale = (scale,) * 3
def last(): return bpy.context.object
def cube(sx, sy, sz, at=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at); o = last(); o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return o
def cyl(r, h, at=(0, 0, 0), rot=(0, 0, 0), v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=at, vertices=v, rotation=[math.radians(q) for q in rot]); return last()

# ---- โลโก้: หน้าตรงคงรูปทรงจริงเป๊ะ เพิ่มความหนาแบบเฉียงไปขวาล่าง
P = lambda s: [((float(a) - 304.5) / 100, (448.5 - float(b)) / 100) for a, b in (q.split(',') for q in s.split())]
for s in ('172,0 354,139 171,301 171,723 0,613 0,172', '411,180 609,330 609,770 437,897 437,460 269,309'):
    add(prism(P(s), 0, .9, (.26, -.2)), 'mark', Y, .045)

# ---- น็อตในช่องใต้หลังคา
def hexnut(r, d):
    o = prism([(r * math.cos(math.radians(30 + 60 * i)), r * math.sin(math.radians(30 + 60 * i))) for i in range(6)], -d / 2, d / 2)
    c = cyl(r * .5, d * 3, rot=(90, 0, 0)); m = o.modifiers.new('h', 'BOOLEAN'); m.object = c; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; c.hide_render = True; c.hide_viewport = True
    return o, c
n, c = hexnut(1.02, .8); add(n, 'nut', S, .09); c.parent = None
group([n, c], (.0, -.2, -1.75), (14, 0, -24))

# ---- ค้อน
H = []
H.append(add(prism([(-.27, -3.6), (.27, -3.6), (.22, -.4), (.17, 2.6), (-.17, 2.6), (-.22, -.4)], -.2, .2), 'hammer', W, .12))
H.append(add(prism([(-.36, -3.75), (.36, -3.75), (.31, -1.2), (-.31, -1.2)], -.29, .29), 'hammer', K, .16))
H.append(add(prism([(-.32, -1.18), (.32, -1.18), (.31, -.92), (-.31, -.92)], -.27, .27), 'hammer', Y, .07))
def bez(a, b, c, d, n=18): return [tuple((1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i] for i in (0, 1)) for t in (k / n for k in range(n + 1))]
claw = [(-.75, 2.1), (-.75, 3.0)] + bez((.3, 3.05), (1.2, 3.05), (1.95, 2.6), (2.25, 1.65)) + bez((2.1, 1.72), (1.7, 2.15), (1.2, 2.3), (.45, 2.1))
H.append(add(prism(claw, -.36, .36), 'hammer', K, .1))
H.append(add(cyl(.36, .5, (-.95, 0, 2.55), (0, 90, 0)), 'hammer', K, .04))
H.append(add(cyl(.62, .62, (-1.42, 0, 2.55), (0, 90, 0)), 'hammer', S, .1))
group(H, (-3.55, 1.9, .35), (8, -32, 22), 1.12)

# ---- ลังของ + หมวกช่าง
B = []
B.append(add(cube(3.1, 2.7, 2.6), 'box', C, .07))
B.append(add(cube(.62, 2.76, 2.66), 'box', Y, .05))
B.append(add(cube(3.12, .05, .05, (0, 0, 1.3)), 'box', CD))
B.append(add(cube(.9, .05, .62, (.88, -1.36, -.72)), 'box', W, .02))
B.append(add(cube(.6, .05, .08, (.88, -1.39, -.62)), 'box', K)); B.append(add(cube(.4, .05, .08, (.78, -1.39, -.82)), 'box', K))
group(B, (4.35, 2.4, -2.15), (17, 0, -28), 1.02)
T = []
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.25, segments=64, ring_count=32); d = last()
for v in d.data.vertices: v.co.z = max(0, v.co.z) * .92; v.co.y *= 1.12
T.append(add(d, 'hat', Y))
T.append(add(cyl(1.58, .16, (0, -.12, .02)), 'hat', Y, .07)); T[-1].scale = (1, 1.14, 1)
for x, r, w in ((0, 1.27, .2), (-.55, 1.2, .16), (.55, 1.2, .16)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r * (1 if not x else .92), minor_radius=w / 2, major_segments=96, minor_segments=20, location=(x, 0, 0), rotation=(0, math.radians(90), 0)); t = last()
    t.scale = (.9, 1.1, 1)
    cut = cube(9, 9, 9, (0, 0, -4.5)); m = t.modifiers.new('c', 'BOOLEAN'); m.object = cut; m.operation = 'DIFFERENCE'; cut.hide_render = True; T.append(cut)
    T.append(add(t, 'hat', W if not x else Y))
group(T, (4.85, 1.2, -.4), (16, 5, 52), .98)

# ---- สายไฟกับลูกบอลเหลือง (โยงเข้าชุดกับโลโก้ MARKETING)
def tube(pts, r, layer, m):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.resolution_u = 32
    s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); cu.materials.append(m); layers.setdefault(layer, []).append(o)
tube([(-2.4, 1.6, -1.2), (-4.4, 1.7, -1.5), (-5.6, 1.6, -2.6), (-5.0, 1.4, -3.9), (-3.0, 1.3, -4.1), (-1.2, 1.3, -3.6), (.3, 1.3, -2.9), (1.8, 1.4, -2.3), (3, 1.6, -2.2)], .075, 'cord', K)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.3, segments=48, ring_count=24, location=(-3.05, 1.1, -3.86)); add(last(), 'cord', Y)

# ---- เส้นประกาย
def tick(x, z, a, l, w=.17):
    o = prism([(-w * .7, 0), (w * .7, 0), (w, l), (-w, l)], -.1, .1); add(o, 'ticks', Y, .06); o.location = (x, 1, z); o.rotation_euler = (0, math.radians(a), 0)
for t in ((-6.55, 2.75, -72, .6), (-5.75, 3.5, -44, .8), (-4.65, 3.95, -18, .75), (6.75, .15, 58, .8), (6.95, -.95, 82, .55)): tick(*t)

# ---- แสงและกล้อง
def area(loc, size, e, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((-7, -11, 10), 7, 1150); area((9, -9, 3), 8, 380); area((2, 6, 9), 6, 500)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, .98, .95, 1); bg.inputs[1].default_value = .62
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 15.2; co = bpy.data.objects.new('c', cam); co.location = (.25, -30, -.05); co.rotation_euler = (math.radians(90), 0, 0); sc.collection.objects.link(co); sc.camera = co
r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = width; r.resolution_y = round(width * 9.9 / 15.2); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
    for dv in pr.devices: dv.use = True
    sc.cycles.device = 'GPU'
except Exception as ex: print('CPU', ex)
if want == 'spin': # น็อตหมุน 60° 16 เฟรม (หกเหลี่ยมจึงวนต่อกันสนิท)
    for k, os_ in layers.items():
        for o in os_: o.hide_render = k != 'nut'
    r.use_border = r.use_crop_to_border = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .40, .565, .20, .455
    for i in range(16):
        for o in (n, c): o.rotation_euler.y = math.radians(60 * i / 16) if o is n else 0
        r.filepath = f'{out}/spin{i:02d}.png'; bpy.ops.render.render(write_still=True)
    sys.exit()
for name in (['all'] if want == 'all' else list(layers) if want == 'each' else want.split(',')):
    for k, os_ in layers.items():
        for o in os_: o.hide_render = not (name == 'all' or name == k)
    r.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
