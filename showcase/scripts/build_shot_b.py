import bpy
import bmesh
import os
import json
import math
from mathutils import Vector

BASE_DIR = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter-video"
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
RENDER_DIR = os.path.join(BASE_DIR, "render")
SCREENS_DIR = r"C:\Users\visha\.gemini\antigravity\scratch\fruit-counter\fruit counter images"
os.makedirs(RENDER_DIR, exist_ok=True)

def cubic_bezier_y(t, p1x=0.22, p1y=1.0, p2x=0.36, p2y=1.0):
    t = max(0.0, min(1.0, t))
    lo, hi = 0.0, 1.0
    for _ in range(18):
        u = (lo + hi) * 0.5
        inv = 1.0 - u
        x = 3.0 * inv * inv * u * p1x + 3.0 * inv * u * u * p2x + u * u * u
        if x < t:
            lo = u
        else:
            hi = u
    u = (lo + hi) * 0.5
    inv = 1.0 - u
    return 3.0 * inv * inv * u * p1y + 3.0 * inv * u * u * p2y + u * u * u

def srgb_to_linear(c):
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4

def hex_to_linear_rgba(h):
    h = h.lstrip("#")
    return (
        srgb_to_linear(int(h[0:2], 16) / 255.0),
        srgb_to_linear(int(h[2:4], 16) / 255.0),
        srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )

# 1. Clean empty scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'

# 2. EEVEE 4.5 fast preview settings (1920x1080, 60fps, 210 frames = 3.5s)
for engine_name in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    try:
        scene.render.engine = engine_name
        break
    except Exception:
        continue

scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.fps = 60
scene.frame_start = 1
scene.frame_end = 210

if hasattr(scene, "eevee"):
    scene.eevee.taa_render_samples = 16
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = False
    if hasattr(scene.eevee, "shadow_ray_count"):
        scene.eevee.shadow_ray_count = 1
    if hasattr(scene.eevee, "shadow_step_count"):
        scene.eevee.shadow_step_count = 5

try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    scene.view_settings.view_transform = 'Filmic'
scene.view_settings.exposure = -0.15

# 3. Seamless warm-cream #FBF9F5 studio cyclorama (matches Shot A identically!)
def create_cyclorama(width=10.0, flat_front=3.0, radius=2.0, back_height=4.0):
    pts = [(0.0, -flat_front, 0.0), (0.0, 0.0, 0.0)]
    steps = 30
    for i in range(1, steps + 1):
        ang = (i / steps) * (math.pi * 0.5)
        pts.append((0.0, math.sin(ang) * radius, radius - math.cos(ang) * radius))
    pts.append((0.0, radius, back_height))

    verts, faces = [], []
    hw = width * 0.5
    for p in pts:
        verts.append((-hw, p[1], p[2]))
        verts.append((hw, p[1], p[2]))
    for i in range(len(pts) - 1):
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))

    mesh = bpy.data.meshes.new("StudioCycloramaMesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new("StudioCyclorama", mesh)
    scene.collection.objects.link(obj)
    mat = bpy.data.materials.new("WarmCreamStudio")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba("#F6F0E4")
    bsdf.inputs["Roughness"].default_value = 0.86
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.14
    obj.data.materials.append(mat)
    return obj

create_cyclorama()

# 4. Poly Haven CC0 studio HDRI
with open(os.path.join(ASSETS_DIR, "manifest.json"), "r") as f:
    manifest = json.load(f)

world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.25
hdri_path = os.path.join(ASSETS_DIR, manifest["hdri"]) if manifest.get("hdri") else ""
if hdri_path and os.path.exists(hdri_path):
    w_tex = wn.new("ShaderNodeTexEnvironment")
    w_tex.image = bpy.data.images.load(hdri_path, check_existing=True)
    w_map = wn.new("ShaderNodeMapping")
    w_map.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(30))
    w_coord = wn.new("ShaderNodeTexCoord")
    wl.new(w_coord.outputs["Generated"], w_map.inputs["Vector"])
    wl.new(w_map.outputs["Vector"], w_tex.inputs["Vector"])
    wl.new(w_tex.outputs["Color"], w_bg.inputs["Color"])
else:
    w_bg.inputs["Color"].default_value = hex_to_linear_rgba("#FBF9F5")
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# 5. Helper: Sleek chamfered floating UI display card with real screenshot texture!
def create_rounded_rect_mesh(name, w, h, radius, thickness, corner_segs=8):
    bm = bmesh.new()
    hw, hh = w * 0.5, h * 0.5
    r = min(radius, hw * 0.9, hh * 0.9)
    centers = [
        ( hw - r,  hh - r, 0.0),
        (-hw + r,  hh - r, math.pi * 0.5),
        (-hw + r, -hh + r, math.pi),
        ( hw - r, -hh + r, math.pi * 1.5),
    ]
    pts_2d = []
    for cx, cy, start_a in centers:
        for i in range(corner_segs + 1):
            a = start_a + (i / corner_segs) * (math.pi * 0.5)
            pts_2d.append((cx + math.cos(a) * r, cy + math.sin(a) * r))

    front_verts = [bm.verts.new((x, -thickness * 0.5, y)) for (x, y) in pts_2d]
    back_verts = [bm.verts.new((x, thickness * 0.5, y)) for (x, y) in pts_2d]
    n = len(pts_2d)
    bm.faces.new(front_verts)
    bm.faces.new(list(reversed(back_verts)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front_verts[i], back_verts[i], back_verts[j], front_verts[j]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    return mesh

def make_frame_material(name, hex_color="#0D3829"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(hex_color)
    bsdf.inputs["Metallic"].default_value = 0.62
    bsdf.inputs["Roughness"].default_value = 0.28
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.45
    return mat

def make_screen_material(name, png_path):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(png_path, check_existing=True)
    tex.extension = 'CLIP'
    links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    # Subtle soft display emission so cream UI reads crisply without graying out!
    if "Emission Color" in bsdf.inputs:
        links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 0.52
    bsdf.inputs["Roughness"].default_value = 0.08
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.55
        bsdf.inputs["Coat Roughness"].default_value = 0.06
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

def build_ui_card(name, png_file, width=0.46, thickness=0.012, frame_hex="#0D3829"):
    aspect = 900.0 / 1440.0  # exact captured screen ratio (1440x900)
    height = width * aspect
    pad = 0.012
    rig = bpy.data.objects.new(name, None)
    scene.collection.objects.link(rig)

    # Anodized forest-green / dark chassis backing
    body_mesh = create_rounded_rect_mesh(f"{name}_BodyMesh", width + pad * 2, height + pad * 2, 0.022, thickness)
    body = bpy.data.objects.new(f"{name}_Body", body_mesh)
    body.parent = rig
    body.data.materials.append(make_frame_material(f"{name}_FrameMat", frame_hex))
    scene.collection.objects.link(body)

    # Crisp front UI display quad (exact UV 0..1 mapping, slightly proud of bezel)
    hw, hh = width * 0.5, height * 0.5
    qy = -thickness * 0.5 - 0.0008
    s_mesh = bpy.data.meshes.new(f"{name}_ScreenMesh")
    s_mesh.from_pydata([(-hw, qy, -hh), (hw, qy, -hh), (hw, qy, hh), (-hw, qy, hh)], [], [(0, 1, 2, 3)])
    uv_layer = s_mesh.uv_layers.new(name="UVMap")
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop_idx, uv in enumerate(uvs):
        uv_layer.data[loop_idx].uv = uv
    s_mesh.update()
    screen = bpy.data.objects.new(f"{name}_Screen", s_mesh)
    screen.parent = rig
    screen.data.materials.append(make_screen_material(f"{name}_ScreenMat", os.path.join(SCREENS_DIR, png_file)))
    scene.collection.objects.link(screen)
    return rig

# 6. Build the 3 Layered Floating Fruit Counter Design-System Cards
card_main  = build_ui_card("Card_Hero_Catalog", "03-fruit-detail-strawberry.png", width=0.52, thickness=0.012, frame_hex="#0D3829")
card_left  = build_ui_card("Card_Left_3D",      "08-fruit-detail-3d-strawberry.png", width=0.38, thickness=0.010, frame_hex="#182226")
card_right = build_ui_card("Card_Right_Home",   "10-all-fruits-catalog.png", width=0.38, thickness=0.010, frame_hex="#182226")

# 7. Grounded real CC0 Poly Haven foreground accents
def world_bbox(objs):
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    found = False
    for o in objs:
        if o.type != 'MESH':
            continue
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            mins.x, mins.y, mins.z = min(mins.x, wc.x), min(mins.y, wc.y), min(mins.z, wc.z)
            maxs.x, maxs.y, maxs.z = max(maxs.x, wc.x), max(maxs.y, wc.y), max(maxs.z, wc.z)
            found = True
    return (mins, maxs) if found else (Vector((0, 0, 0)), Vector((0, 0, 0)))

def import_grounded(slug, name, target_max_dim, pre_rot=None):
    bp = manifest["models"][slug]["path"]
    with bpy.data.libraries.load(bp, link=False) as (df, dt):
        dt.objects = list(df.objects)
    imp = []
    for o in dt.objects:
        if o is not None and o.type in ('MESH', 'EMPTY'):
            scene.collection.objects.link(o)
            imp.append(o)
    bpy.context.view_layer.update()
    roots = [o for o in imp if o.parent not in imp]
    if pre_rot:
        piv = bpy.data.objects.new(f"{name}_Pivot", None)
        scene.collection.objects.link(piv)
        for r in roots:
            r.parent = piv
        piv.rotation_euler = pre_rot
        roots = [piv]
        bpy.context.view_layer.update()
    rig = bpy.data.objects.new(name, None)
    scene.collection.objects.link(rig)
    for r in roots:
        r.parent = rig
    bpy.context.view_layer.update()
    mn, mx = world_bbox(imp)
    d = mx - mn
    s = target_max_dim / max(d.x, d.y, d.z, 1e-5)
    rig.scale = (s, s, s)
    bpy.context.view_layer.update()
    mn, mx = world_bbox(imp)
    off = rig.matrix_world.inverted() @ Vector(((mn.x + mx.x) * 0.5, (mn.y + mx.y) * 0.5, mn.z))
    for r in roots:
        r.location -= off
    bpy.context.view_layer.update()
    return rig, imp

apple, apple_m     = import_grounded("food_apple_01", "Prop_Apple", 0.095)
lime, lime_m       = import_grounded("food_lime_01", "Prop_Lime", 0.068, pre_rot=(math.radians(82), math.radians(10), math.radians(-18)))
pom, pom_m         = import_grounded("food_pomegranate_01", "Prop_Pomegranate", 0.11)

props_layout = {
    apple: ((-0.36, -0.18, 0.0), (0.0, 0.0, math.radians(22))),
    lime:  ((-0.25, -0.22, 0.0), (0.0, 0.0, math.radians(-30))),
    pom:   (( 0.36, -0.19, 0.0), (0.0, 0.0, math.radians(-28))),
}
for obj, meshes in [(apple, apple_m), (lime, lime_m), (pom, pom_m)]:
    obj.location = props_layout[obj][0]
    obj.rotation_euler = props_layout[obj][1]
    bpy.context.view_layer.update()
    mn, _ = world_bbox(meshes)
    if abs(mn.z) > 0.0001:
        rx, ry, rz = props_layout[obj][0]
        obj.location = (rx, ry, rz - mn.z)

# 8. Studio 3-Point Soft Area Lighting
def add_area_light(name, loc, target, energy, color_hex, sx, sy):
    data = bpy.data.lights.new(name=name, type='AREA')
    data.energy = energy
    data.color = hex_to_linear_rgba(color_hex)[:3]
    data.shape = 'RECTANGLE'
    data.size = sx
    data.size_y = sy
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return obj

tgt = (0.0, 0.0, 0.24)
add_area_light("KeyLight",  ( 1.35, -1.25, 1.35), tgt, 68.0, "#FFF7EB", 0.90, 0.90)
add_area_light("FillLight", (-1.55, -1.10, 0.95), tgt, 18.0, "#EEF3FA", 1.80, 1.40)
add_area_light("RimLight",  (-0.55,  1.25, 1.25), tgt, 42.0, "#FFFFFF", 1.40, 0.55)
add_area_light("TopBounce", ( 0.00,  0.35, 2.35), (0.0, 0.25, 0.0), 18.0, "#FDF8EE", 2.4, 2.0)

# 9. 50mm Camera focused crisply on center UI display card
focus_empty = bpy.data.objects.new("FocusTarget", None)
scene.collection.objects.link(focus_empty)
focus_empty.location = (0.0, -0.02, 0.23)

cam_data = bpy.data.cameras.new("HeroCam")
cam_data.lens = 50.0
cam_data.sensor_width = 36.0
cam_data.dof.use_dof = True
cam_data.dof.focus_object = focus_empty
cam_data.dof.aperture_fstop = 5.6

cam = bpy.data.objects.new("HeroCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

track = cam.constraints.new(type='TRACK_TO')
track.target = focus_empty
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

# 10. Choreography (210 frames = 3.5s @ 60fps — exact ease-out [0.22, 1, 0.36, 1]!)
cam_start = Vector((-0.32, -1.78, 0.42))
cam_end   = Vector(( 0.18, -1.52, 0.30))

for f in range(1, 211):
    t = (f - 1) / 209.0
    cam.location = cam_start.lerp(cam_end, cubic_bezier_y(t))
    cam.keyframe_insert(data_path="location", frame=f)

card_poses = [
    (card_main,  ( 0.00,  0.00, 0.27), (math.radians(-5),  0.0, 0.0),                 1,  48, 0.14),
    (card_left,  (-0.37,  0.10, 0.24), (math.radians(-4),  0.0, math.radians(20)),   14,  50, 0.16),
    (card_right, ( 0.37,  0.10, 0.24), (math.radians(-4),  0.0, math.radians(-20)),  24,  50, 0.16),
]

for obj, rest_loc, rest_rot, sf, dur, drop in card_poses:
    rx, ry, rz = rest_loc
    ax, ay, az = rest_rot
    for f in range(1, 211):
        if f < sf:
            e = 0.0
        elif f <= sf + dur:
            e = cubic_bezier_y((f - sf) / float(dur))
        else:
            e = 1.0
        # Gentle floating idle drift once settled
        drift = math.sin(((f - (sf + dur)) / 60.0) * math.pi * 0.9) * 0.005 if f > sf + dur else 0.0
        obj.location = (rx, ry, rz - (1.0 - e) * drop + drift)
        obj.rotation_euler = (ax + math.radians(8) * (1.0 - e), ay, az * (0.7 + 0.3 * e))
        obj.keyframe_insert(data_path="location", frame=f)
        obj.keyframe_insert(data_path="rotation_euler", frame=f)

try:
    bpy.ops.file.pack_all()
except Exception as exc:
    print("pack_all warning:", exc)

blend_out = os.path.join(BASE_DIR, "fruit_counter_shot_b.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_out)
print(f"SAVED_BLEND_B: {blend_out}")

scene.render.image_settings.file_format = 'PNG'
scene.frame_set(210)
scene.render.filepath = os.path.join(RENDER_DIR, "preview_shot_b_hero.png")
bpy.ops.render.render(write_still=True)

scene.frame_set(42)
scene.render.filepath = os.path.join(RENDER_DIR, "preview_shot_b_mid.png")
bpy.ops.render.render(write_still=True)
